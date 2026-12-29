:::{dropdown} Legend
You can customize the way the legend is displayed and the data it shows. Select ![Legend icon](/explore-analyze/images/kibana-legend-icon.svg "") to open the **Legend** panel.

Use **Visibility** to control whether the legend appears, and **Position** to control where. With **Auto**, the legend appears only when the chart has more than one series. **Show** always displays it, even for a single series, and **Hide** never does.

In requests to the Visualizations and Dashboards APIs, `legend.visibility` sets the same options:

- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` The `auto`, `visible`, and `hidden` values match **Auto**, **Show**, and **Hide**.
- {applies_to}`stack: ga =9.5, preview =9.4` The `auto` value always displays the legend, and `visible` displays it only when the chart has more than one series. The `hidden` value matches **Hide**.

For legends positioned outside the chart on the left or right, use **Width** to control the width of the legend panel. Select **Auto**, **Small**, **Medium**, **Large**, or **Extra large**. **Auto** sizes the legend to fit its labels, and the other options set a fixed width. The default depends on your environment:

- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` **Auto** is the default.
- {applies_to}`stack: ga 9.0-9.5` **Medium** is the default.

**Layout** {applies_to}`stack: ga 9.4` {applies_to}`serverless: ga`
:   For legends positioned outside the chart at the top or bottom, choose how series labels are arranged:

    - **List**: A compact layout that flows series labels to fit the available space. List is the default for new charts when the legend is at the top or bottom.
    - **Grid**: A table-style layout that aligns series labels and statistics into rows and columns.

    Existing visualizations retain their layout until you change it.

**Statistics**
:   When every chart layer uses a non-categorical horizontal axis, such as a date, time, or numeric axis, select one or more statistics to show for each series:

    - **Average**: Average of all values
    - **Median**: Median value
    - **Minimum**: Minimum value
    - **Maximum**: Maximum value
    - **Range**: Difference between the minimum and maximum values
    - **Last value**: Last value
    - **Last non-null value**: Last value that isn't null
    - **First value**: First value
    - **First non-null value**: First value that isn't null
    - **Difference**: Difference between the first and last values
    - **Difference %**: Percentage difference between the first and last values
    - **Sum**: Sum of all values
    - **Count**: Number of values
    - **Distinct count**: Number of distinct values
    - **Variance**: Variance of all values
    - **Std deviation**: Standard deviation of all values
    - **Current or last value**: Value of the data point under the pointer, or the last value when the pointer isn't over a data point

    The legend calculates statistics from the data points plotted in the chart for the selected time range, not from the original documents in {{es}}. If **Hide zero values** is on for a `Count`, `Unique count`, or `Sum` function, the chart treats zero values as empty and skips them when it calculates statistics such as **Average** and **Median**. To include zeros, open **Advanced** in that function's settings and turn off **Hide zero values**.

    After you select a statistic that uses the **Grid** layout, you can add a **Series header** above the legend entries.


**Label truncation**
:   For legends positioned inside the chart, outside on the side, or outside at the top or bottom with the **Grid** layout, choose whether to truncate long series labels and set the maximum number of lines for each label.
:::
