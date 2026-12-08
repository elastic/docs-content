If a query that uses a variable control should return all the data until a viewer selects a value, make the control's selection optional. Viewers can then clear the control, and the control shows **Any** while nothing is selected.

To make the selection optional:

1. In your {{esql}} query, use the variable only in conditions inside a `WHERE` command, with `==`, `IN`, `MV_CONTAINS`, or `MV_INTERSECTS`. For example:

    ```esql
    FROM logs-* | WHERE host.name == ?host
    ```

    Controls that allow multiple selections use `MV_CONTAINS` or `MV_INTERSECTS`, as described for [multi-value controls](#esql-multi-values-controls).

2. When you define the control, keep **Make selection optional** turned on. For a new control, this option is on by default. For a control that allows multiple selections, the option is named **Make selections optional**. It isn't available for controls that replace time intervals.

3. Save the control.

The control starts with nothing selected, and the queries that use it return all documents, including documents where the field is empty. This applies to Discover and to dashboard panels. Other conditions in the query still apply. When a viewer selects a value, the query filters by it. To return all documents again, the viewer uses the **Clear control** action.

If you use the variable anywhere else in the query, such as in an `EVAL` command or a `>` comparison, the query returns an error while nothing is selected. When you create a control from one of those positions, **Make selection optional** is turned off and unavailable. If you add such a use to a query whose control is already optional, the {{esql}} editor warns you.

Controls created in earlier versions keep requiring a selection. To make one optional, edit it and turn on **Make selection optional**.
