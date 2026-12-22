import React from "react";
import {
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Line,
} from "recharts";
import moment from "moment";
import groupBy from "lodash/groupBy";

import "./dashboard-item.css";
import "../pages/chartsPage.css";
import LoadingCircle from "./SkeletonLoaders/LoadingCircle";

const Charts = (props) => {
  const displayData = props.chartData.data;
  const { width, height } = props;

  
  if(!displayData){
    return(
      <>
      <LoadingCircle/>
      </>
    )
  }

  if (displayData.length === 0) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center text-center w-100 h-100">
        <legend align="center">{props.chartType} chart</legend>
        <p className="text-muted small mb-0">No {props.chartType} readings recorded yet.</p>
      </div>
    );
  }

  

  return (
    <>
      {displayData && (
        <div className="d-flex flex-column align-items-center">
              <legend align="center">{props.chartType} chart</legend>
          {/* <legend id="charts-legend" align="center">{props.chartType} chart</legend> */}
          <LineChart
            width={width ? width : 500}
            height={height ? height : 300}
            data={displayData}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="dateTaken"
			  tick={null}
            />
            <YAxis />
            <Tooltip
              labelFormatter={(date) => moment(date).format("MM/DD/YYYY")}
              formatter={(value, name, props) => {
                const date = moment(props.payload.dateTaken).format("MM/DD/YYYY");
                const count = Array.isArray(props.payload)
                  ? props.payload.reduce(
                      (sum, data) => sum + data[props.dataKey],
                      0
                    )
                  : props.payload[props.dataKey];
                return [` ${count}`, name];
              }}
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#0d6efd"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              data={displayData}
            />
          </LineChart>
          
        </div>
      )}
    </>
  );
};
export default Charts;
