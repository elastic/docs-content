**Examples**

* To filter by a selected value, use `?`:

  ```esql
  | WHERE field == ?value
  ```

* To group by a selected field, use `??`:

  ```esql
  | STATS count = COUNT(*) BY ??field
  ```

* To adjust a function setting, such as a date histogram interval, use `?`:

  ```esql
  | STATS count = COUNT(*) BY BUCKET(@timestamp, ?interval)
  ```

* To switch the aggregation function, use `??`:

  ```esql
  | STATS metric = ??function(field)
  ```
