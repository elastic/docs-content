You can create controls that let users select multiple values. To do that:

1. Add the [`MV_CONTAINS`](elasticsearch://reference/query-languages/esql/functions-operators/mv-functions/mv_contains.md) function to your query, with a [variable](#add-variable-control) as the first parameter and the field as the second. The query keeps the rows where the field's value is one of the values selected in the control. For example:

    ```esql
    FROM logs-* | WHERE MV_CONTAINS(?values, field)
    ```

    Rows where the field is null or missing also match, because `MV_CONTAINS` treats null as an empty set. To skip them, check that the field isn't null:

    ```esql
    FROM logs-* | WHERE field IS NOT NULL AND MV_CONTAINS(?values, field)
    ```

    If a field holds several values in one row, `MV_CONTAINS` keeps the row only when every one of those values is selected in the control.

    {applies_to}`serverless: preview` {applies_to}`stack: preview 9.4+` To keep the row when at least one of its values is selected in the control, use [`MV_INTERSECTS`](elasticsearch://reference/query-languages/esql/functions-operators/mv-functions/mv_intersects.md) instead.

    :::{note}
    Multi-selection is only available for `?values` variables, not for `??fields` or `??functions` variables.

    To keep only the rows whose field holds every selected value, put the field first: `MV_CONTAINS(field, ?values)`. With two or more selected values, only a multi-valued field can match. The {{esql}} editor doesn't suggest the variable in that position. Enter it manually.
    :::

2. When defining the control, select the **Allow multiple selections** option.

3. Save the control.

The newly configured control becomes available and allows users to select multiple values.
