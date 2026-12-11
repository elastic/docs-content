**Examples**

* To filter by a value that users select, use `?`. In this query, a variable control named `?carrier` that offers carrier names limits the results to the selected carrier:

  ```esql
  FROM kibana_sample_data_flights
  | WHERE Carrier == ?carrier
  ```

* To change the field that a query uses, use `??`. In this query, a variable control named `??field` that offers `AvgTicketPrice` and `FlightDelayMin` changes which field `AVG` averages:

  ```esql
  FROM kibana_sample_data_flights
  | STATS average = AVG(??field)
  ```

* To adjust a function setting, such as a date histogram interval, use `?`:

  ```esql
  | STATS count = COUNT(*) BY BUCKET(@timestamp, ?interval)
  ```

* To switch the aggregation function, use `??`:

  ```esql
  | STATS metric = ??function(field)
  ```
