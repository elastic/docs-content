---
type: reference
description: Change how Kibana displays data view fields. Set a custom label and a formatter for string, number, date, geographic point, IP address, or boolean fields.
applies_to:
  serverless: ga
  stack: ga
products:
  - id: kibana
---

# Format data view fields

You can change how {{kib}} displays a data view field. A formatter changes how its values look, such as showing 5150000 as 4.9MB. A custom label gives the field a different name, and a custom description explains what it holds.

## Before you begin [format-fields-prereqs]

You need a role with the **Data View Management** {{kib}} privilege and the `view_index_metadata` {{es}} privilege. Refer to [Defining roles](/deploy-manage/users-roles/cluster-or-deployment-auth/defining-roles.md).

## Change how a field displays [format-a-field]

1. Go to the **Data Views** management page using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Select the data view that contains the field you want to change.
3. Find the field, then select {icon}`pencil` **Edit**.
4. Optionally, select **Set custom label**, then enter a **Custom label**. {{kib}} shows the label instead of the field name in apps such as **Discover** and **Lens**. Queries and filters still use the original field name.
5. Optionally, select **Set custom description**, then enter a **Custom description**. {{kib}} shows it next to the field in **Discover**, **Lens**, and the **Data Views** management page.
6. To change how the values display, select **Set format**, then select the **Format**. The formats you can select depend on the field type. Refer to [Formatters by field type](#field-formatters-by-field-type).
7. Select **Save**.

Most formats add options when you select them. Before you save, use the **Samples** table in the editor to check how sample values display with your choices. After you save, open the data view in **Discover** to see the field with its new format. Tables on dashboards use the same format.

## Formatters by field type [field-formatters-by-field-type]

$$$field-formatters-several-types$$$To see which formatters you can use with a field, find its type in this table. Select a formatter to see how it works. {{kib}} uses the same field types as {{es}}, and some {{es}} field types are unsupported in {{kib}}.

| Field type | Formatters |
|---|---|
| Boolean | [**Boolean**](#field-formatters-boolean), [**Color / Badge**](#color-badge-field-formatter), [**Static lookup**](#static-lookup-field-formatter), [**String**](#string-transformations), [**URL**](#url-field-formatter) |
| Date | [**Date**](#field-formatters-date), [**Date nanos**](#date-nanos-field-formatter), [**Relative date**](#relative-date-field-formatter), [**String**](#string-transformations), [**URL**](#url-field-formatter) |
| Geographic point | [**Geo point**](#field-formatters-geopoint), [**String**](#string-transformations) |
| [Histogram](elasticsearch://reference/elasticsearch/mapping-reference/histogram.md) | [**Histogram**](#field-formatters-histogram) |
| IP address | [**IP address**](#field-formatters-ip), [**Static lookup**](#static-lookup-field-formatter), [**String**](#string-transformations), [**URL**](#url-field-formatter) |
| Number | [**Boolean**](#field-formatters-boolean), [**Bytes and Bits**](#numeric-pattern-formatters), [**Color / Badge**](#color-badge-field-formatter), [**Currency**](#currency-field-formatter), [**Duration**](#duration-field-formatter), [**Number**](#numeric-pattern-formatters), [**Percentage**](#numeric-pattern-formatters), [**Static lookup**](#static-lookup-field-formatter), [**String**](#string-transformations), [**URL**](#url-field-formatter) |
| String | [**Boolean**](#field-formatters-boolean), [**Color / Badge**](#color-badge-field-formatter), [**Static lookup**](#static-lookup-field-formatter), [**String**](#string-transformations), [**Truncated string**](#truncated-string-field-formatter), [**URL**](#url-field-formatter) |

### Boolean [field-formatters-boolean]

The **Boolean** formatter shows `true` or `false` for values that mean yes or no. It also works for number and string fields. It shows `true` for `true`, `1`, and `yes`, and `false` for `false`, `0`, and `no`. Text values can use any letter case. {{kib}} shows other values as stored. This formatter has no options.

### Bytes and Bits, Number, and Percentage [numeric-pattern-formatters]

$$$field-formatters-numeric$$$These formatters change how a number looks, such as its decimal places, its thousands separators, a percent sign, or a unit like MB. In **Numeral.js format pattern**, enter a pattern that uses the [Elastic numeral pattern](/explore-analyze/numeral-formatting.md) syntax that {{kib}} maintains. If you leave the field empty, {{kib}} uses the default pattern shown in the field label. That default comes from the **Number format**, **Percent format**, or **Bytes format** [advanced setting](kibana://reference/advanced-settings.md#kibana-general-settings). Those settings default to `0,0.[000]`, `0,0.[000]%`, and `0,0.[0]b`, in that order. The decimal and thousands separators that these patterns produce follow the **Formatting locale** advanced setting, which is `en` by default.

For example:

* **Number**: With the pattern `0,0.00`, a stored value of 1234.5 displays as 1,234.50.
* **Percentage**: With the default pattern, a stored value of 0.256 displays as 25.6%. A stored value of 1 means 100%.
* **Bytes and Bits**: With the default pattern, a stored value of 5150000 displays as 4.9MB. With the pattern `0.00b`, it displays as 4.91MB.

### Color / Badge [color-badge-field-formatter]

The **Color / Badge** formatter makes values stand out by showing them in a text color and a background color that you set. It works for number, string, and boolean fields. Values that match a rule show in that rule's colors. Other values show unchanged.

To set it up, select **Add color**. Then define which values the rule matches, and pick a text color and a background color:

* For number fields, enter a **Range** as `start:end`, such as `100:150`. Both ends are included.
* For string fields, enter a **Pattern**. A pattern is a regular expression, and a value matches when any part of it matches. For example, `error` matches `error` and `fatal error`. To match the whole value, use `^` and `$`, as in `^error$`.
* For boolean fields, select `true` or `false` in **Boolean**.

If rules overlap, the last matching rule applies. To add another rule, select **Add color** again.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` For number fields, you can also control the decimal places, thousands separator, or other number format of a colored value. Enter an [Elastic numeral pattern](/explore-analyze/numeral-formatting.md) in **Numeral.js format pattern (optional)**. For example, the pattern `0,0.00` formats 1234.5 as 1,234.50. If you leave the field empty, {{kib}} shows the value as stored. Color ranges still match the original value, not the formatted one. For example, the pattern `0.00` rounds 99.999 to 100.00, but the value still doesn't match a range that starts at 100.

### Currency [currency-field-formatter]

The **Currency** formatter shows a number as an amount of money, for example 1234.5 as $1,234.5. It has no options in the field editor. To change its pattern, update the **Currency format** [advanced setting](kibana://reference/advanced-settings.md#kibana-general-settings). With the default pattern, `($0,0.[00])`, negative values show in parentheses, for example ($1,234.5).

### Date [field-formatters-date]

The **Date** formatter changes how dates display. In **Moment.js format pattern**, enter a pattern that uses the [moment.js](https://momentjs.com/) standard format definitions. If you leave the field empty, {{kib}} uses the default pattern shown in the field label. That pattern comes from the **Date format** [advanced setting](kibana://reference/advanced-settings.md#dateformat), which is `MMM D, YYYY @ HH:mm:ss.SSS` by default. For example, with the pattern `MMM D, YYYY`, a stored value of `2026-11-04T12:00:00Z` displays as `Nov 4, 2026` in a UTC time zone.

### Date nanos [date-nanos-field-formatter]

The **Date nanos** formatter shows dates down to the nanosecond, such as the values of `date_nanos` fields. In **Moment.js format pattern**, enter a pattern and use up to nine `S` characters for the fraction of a second. If you leave the field empty, {{kib}} uses the default pattern shown in the field label. By default, that pattern comes from the **Date with nanoseconds format** [advanced setting](kibana://reference/advanced-settings.md#datenanosformat), which is `MMM D, YYYY @ HH:mm:ss.SSSSSSSSS`.

### Duration [duration-field-formatter]

The **Duration** formatter displays a field that stores a length of time in the unit you prefer, or in plain words. For example, a value stored as 5150 milliseconds can display as `5.15` seconds or as `a few seconds`.

In **Input format**, select the unit that the field stores, from picoseconds to years. The default is **Seconds**. In **Output format**, select how to display the value:

* **Human-readable (approximate)**: Rounded wording, such as `a few seconds` or `2 minutes`. This is the default.
* **Human-readable (precise)**: A number with the unit that fits the value best, such as `5.15 seconds`.
* A single unit, from **Milliseconds** to **Years**: The value in that unit, such as `5.15` for **Seconds**.

Every output format except **Human-readable (approximate)** also shows **Decimal places**, from 0 to 20, which is 2 by default. For a single unit, **Show suffix** adds the unit name after the value. **Use short suffix** and **Include space between suffix and value** change how that unit label looks, for example `5.15 seconds`, `5.15 s`, or `5.15s`. With a single unit, they take effect after you turn on **Show suffix**. **Human-readable (precise)** always shows the unit, so they apply without that step.

### Geo point [field-formatters-geopoint]

The **Geo point** formatter shows a point in the coordinate notation you select. In **Transform**, select the notation to show. A point at latitude 48.8584 and longitude 2.2945 displays as follows:

* **string with the format: "lat,lon"**: Displays as `48.8584,2.2945`.
* **Well-Known Text**: Displays as `POINT (2.2945 48.8584)`.
* **Degrees Minutes Seconds**: Displays as `485130N,0021740E`.
* **Military Grid Reference System (MGRS)**: Displays as `31UDQ48251195`.
* **All formats**: Shows each notation on its own line.

With **- None -**, which is the default, {{kib}} doesn't convert the point.

### Histogram [field-formatters-histogram]

[Histogram fields](elasticsearch://reference/elasticsearch/mapping-reference/histogram.md) support only the **Histogram** formatter. A histogram field stores a set of values and counts, and {{kib}} shows that stored value as JSON. The **Histogram** formatter applies to numbers that {{kib}} calculates from the field. In **Aggregated number format**, select **Number**, **Bytes**, or **Percentage**. To change the pattern, enter an Elastic numeral pattern in **Numeral format pattern (optional)**. For example, with **Bytes** selected and the pattern field empty, 5150000 displays as 4.9MB.

### IP address [field-formatters-ip]

{{es}} returns `ip` field values as text, such as `192.168.1.1`, so the **IP address** formatter doesn't change how they display. The formatter converts a number to an IPv4 address in dotted notation, for example 3232235777 to `192.168.1.1`, and leaves text as it is. To show a label instead of an address, use [**Static lookup**](#static-lookup-field-formatter). This formatter has no options.

### Relative date [relative-date-field-formatter]

The **Relative date** formatter shows how long ago a date was, or how far away it is, instead of the date itself. For example, a date three hours in the past displays as `3 hours ago`. This formatter has no options.

### Static lookup [static-lookup-field-formatter]

The **Static lookup** formatter replaces stored values with labels. It works for string, number, IP address, and boolean fields. For example, if a field stores the code `1`, you can show `Active` instead.

To set it up, select **Add entry**. Enter the stored value in **Key** and the label to show in **Value**. For boolean fields, use `true` or `false` as the key. To label values that have no entry, enter a label in **Value for unknown key**. If you leave that field empty, {{kib}} shows the stored value.

### String [string-transformations]

$$$string-field-formatters$$$The **String** formatter applies a transform to any field that supports it. In **Transform**, select one of the supported transformations:

* **Lower Case**: `Quick Fox` becomes `quick fox`.
* **Upper Case**: `Quick Fox` becomes `QUICK FOX`.
* **Title Case**: `hello world` becomes `Hello World`.
* **Short Dots**: Replaces the content before each `.` character with the first character of that segment. For example, `com.organizations.project.ClassName` becomes `c.o.p.ClassName`.
* **Base64 Decode**: `SGVsbG8gd29ybGQ=` becomes `Hello world`.
* **URL Param Decode**: `hello%20world` becomes `hello world`.

### Truncated string [truncated-string-field-formatter]

The **Truncated string** formatter keeps long text short. In **Field length**, enter the number of characters to keep. {{kib}} cuts longer text to that length and adds `...` at the end. Text that is at most three characters over the length stays whole. For example, with a **Field length** of `10`, `The quick brown fox` displays as `The quick ...`.

If you leave **Field length** empty, {{kib}} doesn't shorten the text.

### URL [url-field-formatter]

The **URL** formatter converts the contents of any field that supports it into a link, image, or audio reference.

In **Type**, select how to show the value:

* **Link**: Converts the contents of the field into a URL. By default, the link opens in a new tab. To open it in the current tab, turn off **Open in a new tab**.
* **Image**: Renders the field value as an image. In **Width** and **Height**, enter a maximum size in pixels. {{kib}} keeps the aspect ratio and doesn't enlarge images that are smaller than that size.
* **Audio**: Renders the field value as audio.

To customize URL field formats, enter templates in **URL template** and **Label template**. A **URL template** adds values to a partial URL. To add the contents of the field to a fixed URL, use the `{{value}}` string.

For example, when:

* A field contains a user ID
* A field uses the **URL** formatter
* The **URL template** is `http://company.net/profiles?user_id={­{{value}}­}`

The resulting URL replaces `{{value}}` with the user ID from the field.

The `{{value}}` template string URL-encodes the contents of the field. When a field encoded into a URL contains non-ASCII characters, the characters are replaced with a `%` character and the appropriate hexadecimal code. For example, field contents `users/admin` result in the URL template adding `users%2Fadmin`.

When the formatter type is **Image**, the `{{value}}` template string specifies the name of an image at the specified URL.

You can render base64 images from data within a document by using the following **URL template**:

```text
data:image/png;base64,{{value}}
```

For example:

:::{image} /explore-analyze/images/kibana-data_view_format_url_image_base64.png
:alt: Data view editing to load base64 encoded PNG data
:screenshot:
:::

This configuration renders a PNG file in Discover as follows:

:::{image} /explore-analyze/images/kibana-discover-render_base64_image.png
:alt: Sample output of PNG loading in Discover
:screenshot:
:::

When the formatter type is **Audio**, the `{{value}}` template string specifies the name of an audio file at the specified URL.

To pass values directly to the URL without encoding them, use the `{{rawValue}}` string.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` To insert a value into the [Rison](https://github.com/Nanonid/rison)-encoded state of a {{kib}} app URL, use the `{{risonValue}}` string in the URL template. Place it inside single quotes, for example `query:'{{risonValue}}'`. It escapes the value for Rison, then URL-encodes it, so that values containing `'` or `!` don't break the app state.

A **Label template** specifies a text string that appears instead of the raw URL. You can use the `{{value}}` template string in label templates. You can also use the `{{url}}` template string to display the formatted URL.

## Default formatter from the field unit [field-formatters-meta-unit]

If a numeric field has a unit in its {{es}} mapping, {{kib}} uses a matching formatter for it until you select another format. To set the unit, add `unit` to the [`meta`](elasticsearch://reference/elasticsearch/mapping-reference/mapping-field-meta.md) mapping parameter of the field, for example `"meta": { "unit": "ms" }`. The unit selects the default formatter:

| Value of `unit` | Default formatter |
|---|---|
| `percent` | **Percentage**. Use the value 1 to mean 100%. |
| `byte` | **Bytes and Bits** |
| A [time unit](elasticsearch://reference/elasticsearch/rest-apis/api-conventions.md#time-units): `nanos`, `micros`, `ms`, `s`, `m`, `h`, or `d` | **Duration**, with the unit as the **Input format**, **Human-readable (precise)** output, 2 decimal places, and a short suffix |

If the field has different units in the indices of the data view, {{kib}} doesn't set a default formatter.

## Related pages


* [Data views](../data-views.md)
* [Customize data view fields](customize-data-view-fields.md)
