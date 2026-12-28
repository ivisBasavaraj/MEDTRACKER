"""Raspberry Pi 4 demonstration only. No medical or emergency use."""
from collections import deque
from statistics import median
from math import sqrt
from time import monotonic, sleep
from struct import unpack
from urllib.error import URLError
from urllib.request import Request, urlopen
import json
import os

import numpy as np

def estimate(samples):
    # 50 Hz, two optical channels. Reject abrupt contact changes.
    if len(samples)<250:
        return None
    data = np.asarray(samples, dtype=float)
    if np.max(np.abs(np.diff(data,axis=0))/data[:-1]) > .035:
        print("Contact changed; collecting a fresh window")
        return None
    z = data/data.mean(axis=0)-1
    t = np.arange(len(z))
    z -= np.column_stack([np.polyval(np.polyfit(t,y,2),t) for y in z.T])
    freq = np.fft.rfftfreq(2048,1/50)
    spectrum = np.fft.rfft(z*np.hanning(len(z))[:,None],2048,axis=0)
    band = (freq>=.65)&(freq<=3)
    power = abs(spectrum[band])**2
    peaks = freq[band][power.argmax(axis=0)]
    f = peaks[1]
    near = abs(freq[band]-f)<.19
    quality = power[near].sum(axis=0)/(power.sum(axis=0)+1e-20)
    a = spectrum[band][near]
    amp = np.linalg.norm(a,axis=0)
    print("Red/IR peak BPM",np.round(peaks*60,1),"peak fraction",quality.round(2))
    if abs(peaks[0]-f)>.13 or min(quality)<.42 or min(amp)<.008:
        return None
    # Validate pulse rate independently from oxygen saturation.
    # A weak red/IR relationship must not discard an otherwise usable BPM.
    coherence = np.vdot(a[:,0],a[:,1]).real/np.prod(amp)

    ratio = amp[0]/amp[1]
    oxygen = -45.060*ratio**2+30.354*ratio+94.845

    # SpO2 remains unavailable unless its additional quality checks pass.
    valid_spo2 = (
        .3 <= ratio <= 1.5
        and 0 < oxygen <= 100
        and coherence > .9
        and min(quality) > .6
    )
    bpm = round(f*60)
    spo2 = round(oxygen, 1) if valid_spo2 else None
    print(f"Pulse accepted: BPM={bpm}, red/IR coherence={coherence:.2f}, SpO2_valid={valid_spo2}")
    return bpm, spo2

# GPIO17 (physical 11) connects to a 3.3V-compatible active buzzer
# driver input. Never route an external 5V signal into the Pi GPIO.
# Limit alarms are optional demonstration settings, not clinical thresholds.
class Alarm:
    def __init__(self, buzzer, args):
        self.buzzer = buzzer
        self.args = args
        self.reset()

    def reset(self):
        self.reason = ''
        self.count = 0

    def update(self, bpm, oxygen):
        a = self.args
        reason = ''
        if bpm != '--':
            if a.bpm_min is not None and float(bpm) < a.bpm_min:
                reason = 'Demo low BPM'
            if a.bpm_max is not None and float(bpm) > a.bpm_max:
                reason = 'Demo high BPM'
        if oxygen != '--' and a.spo2_min is not None and float(oxygen.rstrip('%')) < a.spo2_min:
            reason = 'Demo low SpO2'
        self.count = self.count + 1 if reason and reason == self.reason else int(bool(reason))
        self.reason = reason

    def tick(self, now, fall_end):
        if now < fall_end:
            sound = (fall_end-now) % .5 > .25
        else:
            sound = self.count >= 3 and now % 1.5 < .25
        self.buzzer.value = bool(sound)

def monitor(alarm, args):
    import smbus
    from PIL import Image, ImageDraw, ImageFont
    bus = smbus.SMBus(1)
    font = ImageFont.load_default()
    def cmd(c):
        bus.write_byte_data(0x3c,0,c)
    def write(r,v):
        bus.write_byte_data(0x57,r,v)
    def read(r):
        return bus.read_byte_data(0x57,r)
    def screen(lines):
        img = Image.new('1',(128,64))
        pen = ImageDraw.Draw(img)
        for i,line in enumerate(lines):
            pen.text((2,15*i),line,font=font,fill=1)
        for page in range(8):
            for c in (176+page,0,16):
                cmd(c)
            for start in range(0,128,16):
                data = [sum(bool(img.getpixel((x,page*8+b)))<<b for b in range(8))
                        for x in range(start,start+16)]
                bus.write_i2c_block_data(0x3c,64,data)
    # 250 samples at 50 Hz = 5 seconds of signal for the first estimate.
    samples = deque(maxlen=300)
    # Two consistent estimates confirm BPM without adding a long delay.
    history = deque(maxlen=2)
    saved = {}

    def publish(bpm, oxygen, motion, status, g, red, ir):
        """Send the same current values shown on the OLED to MEDTRACKER."""
        if not args.api_url:
            return
        payload = {
            'email': args.patient_email,
            'deviceId': args.device_id,
            'bpm': None if bpm == '--' else bpm,
            'spo2': None if oxygen == '--' else oxygen.rstrip('%'),
            'motion': motion,
            'status': status,
            'acceleration': round(g, 2),
            'red': red,
            'ir': ir,
        }
        request = Request(
            args.api_url.rstrip('/') + '/api/iot/pi-telemetry',
            data=json.dumps(payload).encode('utf-8'),
            headers={'Content-Type': 'application/json', 'x-api-key': args.api_key},
            method='POST',
        )
        try:
            with urlopen(request, timeout=.75):
                pass
        except (URLError, TimeoutError, OSError) as err:
            # A dashboard outage must never stop the local OLED/buzzer demo.
            print('Dashboard publish failed:', err, flush=True)
    def clear():
        saved.clear()
        alarm.reset()
        samples.clear()
        history.clear()
    low = -10
    alert = moving = next_update = last = 0
    ir = red = 0
    try:
        for c in bytes.fromhex('AE D5 80 A8 3F D3 00 40 8D 14 20 02 A1 C8 DA 12 81 CF D9 F1 DB 40 A4 A6 AF'):
            cmd(c)
        screen(['SMART HEALTH','Demo only','Starting...'])
        bus.write_byte_data(0x68,107,0)
        sleep(.1)
        bus.write_byte_data(0x68,28,8)
        write(9,64)
        sleep(.2)
        for r,v in [(4,0),(5,0),(6,0),(8,0),(10,0x23),(12,36),(13,36),(9,3)]:
            write(r,v)
        print('Demo only. Press Ctrl+C to stop.')
        while True:
            now = monotonic()
            axes = unpack('>hhh',bytes(bus.read_i2c_block_data(0x68,59,6)))
            g = sqrt(sum(a*a for a in axes))/8192
            if g<.5:
                low = now
            if g>1.6 or g<.5:
                moving = now+2
                clear()
            if now-low<1.2 and g>2:
                alert = now+8
                low = -10
            motion = 'POSSIBLE FALL' if now<alert else 'Movement' if now<moving else 'Steady'
            alarm.tick(now, alert)
            if read(5):
                clear()
                for r in (4,5,6):
                    write(r,0)
            for _ in range((read(4)-read(6))&31):
                d = bytes(bus.read_i2c_block_data(0x57,7,6))
                red = int.from_bytes(d[:3],'big')&0x3ffff
                ir = int.from_bytes(d[3:],'big')&0x3ffff
                last = monotonic()
                if 10000<=ir<260000 and 1000<=red<260000 and motion=='Steady':
                    samples.append((red,ir))
                else:
                    clear()
            if now>=next_update:
                next_update = now+1
                bpm = oxygen = '--'
                if now-last>1:
                    clear()
                    status = 'Sensor timeout'
                elif motion!='Steady':
                    status = 'Hold still'
                elif ir<10000:
                    status = 'Place finger'
                elif max(red,ir)>=260000 or red<1000:
                    status = 'Adjust finger'
                elif len(samples)<250:
                    status = 'Measuring...'
                else:
                    status = 'Checking pulse'
                    result = estimate(samples)
                    if result is None:
                        history.clear()
                    else:
                        history.append(result[0])
                        if result[1] is not None:
                            oxygen = str(result[1])+'%'
                        if len(history)==2 and max(history)-min(history)<=10:
                            bpm = str(median(history))
                            status = 'Demo only'
                # Only fresh estimates may trigger limit alerts.
                alarm.update(bpm, oxygen)
                if alarm.count >= 3:
                    status = alarm.reason
                def label(key, value):
                    if value != '--':
                        saved[key] = (now, value)
                    elif key in saved and now-saved[key][0] < 10:
                        return 'Prev ' + key + ' ' + saved[key][1]
                    return key + ': ' + value
                lines = [label('BPM',bpm), label('SpO2',oxygen),motion,status]
                if any(v.startswith('Prev') for v in lines[:2]) and alarm.count < 3:
                    lines[3] = 'Prev = old, demo'
                print(' | '.join(lines),f'{g:.2f}g RED={red} IR={ir}',flush=True)
                screen(lines)
                publish(bpm, oxygen, motion, status, g, red, ir)
            sleep(.012)
    except KeyboardInterrupt:
        print('Stopped')
    finally:
        try:
            alarm.buzzer.off()
            write(9,128)
        finally:
            try:
                cmd(174)
            finally:
                bus.close()


def main():
    import argparse
    p = argparse.ArgumentParser(description="Pi 4 classroom demo only. Do not rely on it for safety.")
    p.add_argument('--test-buzzer',action='store_true',help='Three short beeps, no I2C needed')
    p.add_argument('--active-low',action='store_true',help='For active-low driver modules only')
    p.add_argument('--bpm-min',type=float)
    p.add_argument('--bpm-max',type=float)
    p.add_argument('--spo2-min',type=float)

    # These can also be supplied without placing secrets in a shell history.
    p.add_argument('--api-url', default=os.getenv('MEDTRACKER_API_URL'),
                   help='MEDTRACKER server URL, e.g. http://192.168.1.20:4000')
    p.add_argument('--api-key', default=os.getenv('MEDTRACKER_API_KEY'),
                   help='IoT API key (or set MEDTRACKER_API_KEY)')
    p.add_argument('--patient-email', default=os.getenv('MEDTRACKER_PATIENT_EMAIL'),
                   help='Existing MEDTRACKER patient email')
    p.add_argument('--device-id', default=os.getenv('MEDTRACKER_DEVICE_ID', 'raspberry-pi-4'),
                   help='A label for this Raspberry Pi')
    a = p.parse_args()
    if a.bpm_min is not None and a.bpm_max is not None and a.bpm_min>=a.bpm_max:
        p.error('Choose bpm-min below bpm-max')
    if a.api_url and (not a.api_key or not a.patient_email):
        p.error('--api-url requires --api-key and --patient-email (or their MEDTRACKER_* environment variables)')
    try:
        from gpiozero import Buzzer
    except ImportError:
        p.error('Missing python3-gpiozero. Repair the SD filesystem before installing packages.')
    with Buzzer(17,active_high=not a.active_low,initial_value=False) as buzzer:
        try:
            if a.test_buzzer:
                print("Listen for three short beeps on GPIO17")
                for _ in range(3):
                    buzzer.on()
                    sleep(.2)
                    buzzer.off()
                    sleep(.3)
            else:
                monitor(Alarm(buzzer,a), a)
        finally:
            buzzer.off()

if __name__ == '__main__':
    main()
