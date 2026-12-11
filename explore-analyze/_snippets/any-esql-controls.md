If a query should return all the data until a viewer picks a value, make the control's selection optional. While nothing is selected, the control shows **Any** and the query doesn't filter by that variable. When a viewer selects a value, the query filters by it. To show all the data again, the viewer uses the **Clear control** action.

This works in Discover and in dashboard panels. With nothing selected, a condition on the variable also matches documents where the field is empty. The other conditions in the query still apply.

The query must use the variable only in conditions inside a `WHERE` command, with `==`, `IN`, `MV_CONTAINS`, or `MV_INTERSECTS`. Controls that allow multiple selections use `MV_CONTAINS` or `MV_INTERSECTS`, as described for [multi-value controls](#esql-multi-values-controls). For example:

```esql
FROM logs-* | WHERE host.name == ?host
```

If a control is optional and its variable appears anywhere else, such as in an `EVAL` command or a `>` comparison, the query returns an error while nothing is selected. The {{esql}} editor warns you about these uses.

To make the selection optional:

1. Write your {{esql}} query so that it uses the variable in a supported condition.
2. When you create or edit the control, turn on **Make selection optional**. For a new control, this option is on by default. If you create the control from a position that doesn't support it, the option is turned off and unavailable, and the control always keeps a selection. The option isn't available for controls that replace time intervals.
3. Save the control.

Controls created in earlier versions keep requiring a selection. To make one optional, edit it and turn on **Make selection optional**.
