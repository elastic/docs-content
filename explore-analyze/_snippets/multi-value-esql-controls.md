You can create controls that let users select multiple values. To do that:

1. Add a function that compares your field with the control's [variable](#add-variable-control). Multi-selection works only with variables that start with `?`, not with `??fields` or `??functions` variables. In the examples, replace `?values` with the name of your variable and `field` with the name of your field. Use the form that matches the rows you want to keep:

    * To keep rows where the field's value is one of the values selected in the control, use [`MV_CONTAINS`](elasticsearch://reference/query-languages/esql/functions-operators/mv-functions/mv_contains.md) with the variable first:

        ```esql
        FROM logs-* | WHERE MV_CONTAINS(?values, field)
        ```

        If a field holds several values in one row, the row matches only when every one of them is selected. Rows where the field is null or missing also match, because `MV_CONTAINS` treats null as an empty set.

    * To skip rows where the field is null or missing, add `field IS NOT NULL`:

        ```esql
        FROM logs-* | WHERE field IS NOT NULL AND MV_CONTAINS(?values, field)
        ```

    * {applies_to}`serverless: preview` {applies_to}`stack: preview 9.4+` To keep a row when at least one of its values is selected, use [`MV_INTERSECTS`](elasticsearch://reference/query-languages/esql/functions-operators/mv-functions/mv_intersects.md):

        ```esql
        FROM logs-* | WHERE MV_INTERSECTS(?values, field)
        ```

    * To keep only rows whose field holds every selected value, use `MV_CONTAINS` with the field first. This form suits fields that hold several values in one row. For a single-valued field, no row matches once two or more values are selected in the control. The {{esql}} editor doesn't suggest the variable in that position, so add it to your query manually:

        ```esql
        FROM logs-* | WHERE MV_CONTAINS(field, ?values)
        ```

2. When defining the control, select the **Allow multiple selections** option.

3. Save the control.

The newly configured control becomes available and allows users to select multiple values.
