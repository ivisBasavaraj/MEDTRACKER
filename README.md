# MEDTRACKER

## Raspberry Pi live monitor

The supplied `health_buzzer.py` can publish its **demonstration-only** display values to the dashboard. The API keeps only the latest Pi reading in memory, so it is cleared whenever the server restarts. This is not a medical record or emergency service.

1. In `server/.env`, set a strong shared device key: `IOT_API_KEY=replace-with-a-long-random-secret`.
2. Start the API and React app as usual. For a deployed browser build, set `REACT_APP_API_URL=https://your-api.example.com` before building the client. It defaults to `http://localhost:4000` during local development.
3. On the Pi, run the script with the target patient's existing MEDTRACKER email and the same device key. Do **not** use `localhost` for the API URL unless the Pi itself runs the server; use your computer/server's LAN IP or public HTTPS URL instead.

Example:

```bash
python3 health_buzzer.py --api-url http://192.168.1.20:4000 --api-key 'your-device-key' --patient-email patient@example.com
```

The device sends `bpm`, `spo2`, movement/fall state, sensor status, acceleration, RED, and IR once per display refresh to `POST /api/iot/pi-telemetry`. The dashboard receives updates through the existing authenticated live stream.






