# egypt-natid: Egyptian National ID Validator & Parser

Validate, parse and generate Egyptian National ID numbers in TypeScript and JavaScript.

<p dir="rtl">التحقق من الرقم القومي المصري وتحليله في TypeScript وJavaScript.</p>

[![npm version](https://img.shields.io/npm/v/egypt-natid)](https://www.npmjs.com/package/egypt-natid)
[![npm weekly downloads](https://img.shields.io/npm/dw/egypt-natid)](https://www.npmjs.com/package/egypt-natid)
[![CI](https://github.com/mahmoudEbeid2/egyptian-national-id/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mahmoudEbeid2/egyptian-national-id/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/egypt-natid)](LICENSE)

[Install](#install) · [Quick start](#quick-start) · [Recipes](#recipes) · [API](#api) · [ID format](#what-the-14-digits-mean) · [Limits](#what-the-number-does-not-tell-you) · [Check digit](#the-check-digit) · [CLI](#cli) · [بالعربية](#بالعربية)

## Install

```bash
npm install egypt-natid
```

Works with Node.js 18 or later and in browsers, with `import` and with `require`.

## Quick start

```js
import { parse, validate, validateDetailed } from "egypt-natid";

validate("20005202100013"); // true

const person = parse("20005202100013");
person.birthDateISO; // "1900-05-20"
person.gender; // "Male"
person.governorate.nameEn; // "Giza"

const result = validateDetailed("2000520210001");
result.code; // "INVALID_LENGTH"
result.messageAr; // "يجب أن يتكون الرقم القومي من 14 رقمًا."
```

All IDs in this file are synthetic.

## Features

- **No runtime dependencies.** Importing only `validate` adds about 1.5 kB (minified and gzipped).
- **Arabic digits.** Accepts `٠-٩` and `۰-۹` as well as `0-9`, and ignores surrounding spaces.
- **Arabic error messages.** Every error has a code, an English message and an Arabic message.
- **Zod.** `egypt-natid/zod` is a ready schema for Zod 3 and Zod 4.
- **Generator.** Creates valid IDs for tests, with the birth date, gender and governorate you choose.
- **CLI.** Validate, analyze, filter and generate IDs from the terminal.
- **Types.** Written in TypeScript, with declarations for ES modules and CommonJS.

## Recipes

### React Hook Form with Zod and Arabic errors

```bash
npm install egypt-natid zod react-hook-form @hookform/resolvers
```

```tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { egyptianNationalId } from "egypt-natid/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z.object({
  nationalId: egyptianNationalId({ locale: "ar" }),
});

type FormValues = z.infer<typeof schema>;

export function CustomerForm({ onSave }: { onSave: (values: FormValues) => void }) {
  const { register, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { nationalId: "" },
  });
  const error = formState.errors.nationalId;

  return (
    <form dir="rtl" noValidate onSubmit={handleSubmit((values) => onSave(values))}>
      <label htmlFor="nationalId">الرقم القومي</label>
      <input id="nationalId" dir="ltr" inputMode="numeric" {...register("nationalId")} />
      {error && <p role="alert">{error.message}</p>}
      <button type="submit">حفظ</button>
    </form>
  );
}
```

`onSave` receives the normalized ID, even if the user typed Arabic digits. The schema also works on its own:

```js
import { egyptianNationalId } from "egypt-natid/zod";

const schema = egyptianNationalId({ locale: "ar" });

schema.parse(" ٢٠٠٠٥٢٠٢١٠٠٠١٣ "); // "20005202100013"
schema.safeParse("20005202100014").error.issues[0].message; // "الرقم القومي غير صحيح. يُرجى مراجعة الأرقام والمحاولة مرة أخرى."
```

### Express

```ts
import express from "express";
import { validateDetailed } from "egypt-natid";

const app = express();
app.use(express.json());

app.post("/customers", (req, res) => {
  const result = validateDetailed(req.body?.nationalId);

  if (!result.valid) {
    res.status(400).json({ code: result.code, message: result.messageAr });
    return;
  }

  const { nationalId, birthDateISO } = result.data;
  // Save nationalId here.
  res.status(201).json({ nationalId, birthDateISO });
});

app.listen(3000);
```

### NestJS

```ts
import { BadRequestException, Body, Controller, Injectable, Post } from "@nestjs/common";
import type { PipeTransform } from "@nestjs/common";
import { validateDetailed } from "egypt-natid";

@Injectable()
export class NationalIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const result = validateDetailed(value);
    if (!result.valid) {
      throw new BadRequestException({ code: result.code, message: result.messageAr });
    }
    return result.data.nationalId;
  }
}

@Controller("customers")
export class CustomersController {
  @Post()
  create(@Body("nationalId", NationalIdPipe) nationalId: string) {
    return { nationalId };
  }
}
```

### Store the normalized ID

`validate()` accepts Arabic digits and surrounding spaces, so the raw input may not match what you already stored. Save `nationalId` from the result, as a string:

```js
import { safeParse, sanitize } from "egypt-natid";

safeParse(" ٢٠٠٠٥٢٠٢١٠٠٠١٣ ")?.nationalId; // "20005202100013"
safeParse("not an ID"); // null

// Spaces or dashes inside the ID are rejected. Remove them first if you expect them.
safeParse("2-000520-21-00013"); // null
sanitize("2-000520-21-00013"); // "20005202100013"
```

### Age on 1 October for school admission

School admission in Egypt depends on the child's age on 1 October. `ageOn()` returns the age in full years on a date:

```js
import { ageOn, generateId } from "egypt-natid";

const bornOnOctober1 = generateId({ birthYear: 2020, birthMonth: 10, birthDay: 1 });
const bornOnOctober2 = generateId({ birthYear: 2020, birthMonth: 10, birthDay: 2 });

ageOn(bornOnOctober1, "2026-10-01"); // 6
ageOn(bornOnOctober2, "2026-10-01"); // 5
```

Pass the date as a `"YYYY-MM-DD"` string. The result is then the same in every timezone.

### Mask IDs in logs

```js
import { mask } from "egypt-natid";

mask("20005202100013"); // "200052021*****"
mask("2000520210001"); // "**************"
```

The birth date and governorate stay visible, so a masked ID is still personal data. Input that is not 14 digits is hidden completely.

### Test data

```js
import { generateId, parse, validate } from "egypt-natid";

generateId(); // e.g. "20005202100013"

const id = generateId({ birthYear: 1995, gender: "Female", governorateCode: 2 });
validate(id); // true
parse(id).birthYear; // 1995
parse(id).genderAr; // "أنثى"
parse(id).governorate.nameAr; // "الإسكندرية"
```

Birth dates are never in the future. An invalid option, such as month 13, throws a `RangeError`. The result is random, and could by chance match a real ID, so use it only for testing.

### Lists of IDs

```js
import { filter, mapWithAnalysis, stats } from "egypt-natid";

const people = [
  { name: "Ahmed", nid: "20005202100013" },
  { name: "Mona", nid: "20402290200005" },
  { name: "Typo", nid: "123" },
];

filter(people, { key: "nid", gender: "female" }); // [{ name: "Mona", nid: "20402290200005" }]
mapWithAnalysis(people, "nid").map((person) => person.analysis.birthYear); // [1900, 1904]
stats(people, { key: "nid" }).governoratesDistribution; // { Giza: 1, Alexandria: 1 }
```

Items with an invalid ID are skipped.

## API

`id` is a `string` or a `number`. Every function that takes an ID accepts Arabic and Persian digits and surrounding spaces.

### Functions and values

| Export | Returns | Description |
|---|---|---|
| `validate(id, options?)` | `boolean` | Whether the ID is structurally valid. |
| `validateDetailed(id, options?)` | `NationalIdValidationResult` | `{ valid: true, data }`, or `{ valid: false, code, message, messageAr }`. |
| `parse(id, options?)` | `NationalIdAnalysis` | The data in the ID. Throws an `Error` if it is not valid. |
| `safeParse(id, options?)` | `NationalIdAnalysis \| null` | Like `parse()`, but returns `null` instead of throwing. |
| `ageOn(id, date)` | `number \| null` | Age in full years on a `Date` or `"YYYY-MM-DD"`. `null` if the ID is not valid or the date is before birth. Throws a `RangeError` for an invalid date. |
| `sanitize(id)` | `string` | Converts Arabic and Persian digits and removes everything that is not a digit. Does not validate. |
| `mask(id)` | `string` | Hides the serial and check digits. |
| `generateId(options?)` | `string` | A random valid ID. Options: `birthYear`, `birthMonth`, `birthDay`, `governorateCode`, `gender`. |
| `filter(list, criteria)` | `T[]` | The items that match the [criteria](#filter-criteria). |
| `mapWithAnalysis(list, key?)` | `Array` | Adds `analysis` to each object, or returns `{ nationalId, analysis }` for a list of IDs. |
| `stats(list, { key }?)` | `object` | Totals by gender, adults and place of birth, governorate counts, and age and birth year ranges. |
| `isMale(id)` | `boolean` | `false` for an invalid ID, like all the `is...` functions. |
| `isFemale(id)` | `boolean` | |
| `isAdult(id)` | `boolean` | 18 or older today. |
| `isInsideEgypt(id)` | `boolean` | The code is not 88 (born abroad). |
| `isFromGovernorate(id, code)` | `boolean` | |
| `isFromRegion(id, region)` | `boolean` | Ignores case. |
| `getGovernorate(code)` | `Governorate \| null` | Accepts `1` and `"01"`. |
| `GOVERNORATES` | `object` | All governorates by code. Frozen. |
| `NationalIdRegex` | `RegExp` | Checks the format only: Western digits, no spaces, no check digit. |
| `NationalIdSchemaMap` | `object` | `{ pattern, errorMessage }` for schema libraries. |

From `egypt-natid/zod` (needs `zod` 3.20 or later, or 4):

| Export | Description |
|---|---|
| `egyptianNationalId(options?)` | A string schema. Its output is the normalized ID. The error code is in `issue.params.code`. |

### Types

| Type | Description |
|---|---|
| `NationalIdAnalysis` | Result of `parse()`. |
| `NationalIdValidationResult` | Result of `validateDetailed()`. Check `valid` to narrow it, which needs `strict` in your `tsconfig.json`. |
| `NationalIdErrorCode` | The [error codes](#error-codes). |
| `ValidateOptions` | The [options](#options). |
| `NationalIdFilter` | The [criteria](#filter-criteria) of `filter()`. |
| `Governorate` | `{ code, nameEn, nameAr, region }`. |
| `EconomicRegion` | Region names, see the [governorate codes](#governorate-codes). |
| `Gender` | `"Male"` or `"Female"`. |
| `EgyptianNationalIdOptions` | Options of `egyptianNationalId()`, from `egypt-natid/zod`. |
| `EgyptianNationalIdSchema` | The schema type, from `egypt-natid/zod`. |

### Result of `parse()`

| Field | Type | Description |
|---|---|---|
| `nationalId` | `string` | 14 Western digits. |
| `birthDateISO` | `string` | `"YYYY-MM-DD"`. The same in every timezone, so use it for storage and JSON. |
| `birthDate` | `Date` | Midnight in local time. |
| `birthYear`, `birthMonth`, `birthDay` | `number` | |
| `age` | `number` | Full years, today or on `referenceDate`. |
| `isAdult` | `boolean` | 18 or older. |
| `gender`, `genderAr` | `string` | `"Male"` and `"ذكر"`, or `"Female"` and `"أنثى"`. |
| `governorate` | `Governorate` | |
| `region` | `string` | Region of the governorate. |
| `insideEgypt` | `boolean` | `false` for code 88. |

### Options

For `validate`, `validateDetailed`, `parse`, `safeParse` and `egyptianNationalId`:

| Option | Default | Description |
|---|---|---|
| `checksum` | `true` | Verify the [check digit](#the-check-digit). |
| `referenceDate` | now | The `Date` used as "today" for the age and the future-date check. |
| `locale` | `"en"` | `"en"` or `"ar"`, the language of the messages. Only for `egyptianNationalId`. |

`referenceDate` is read in local time. `new Date("2018-05-20")` is midnight UTC, which is still 19 May in the Americas. Use `new Date(2018, 4, 20)`, where months start at 0. An invalid date throws a `RangeError`, except in `safeParse()`, which returns `null`.

### Error codes

Checks run in this order and stop at the first failure. Messages never contain the ID.

| Code | `message` | `messageAr` |
|---|---|---|
| `NON_NUMERIC` | National ID must contain digits only. | يجب أن يحتوي الرقم القومي على أرقام فقط. |
| `INVALID_LENGTH` | National ID must be exactly 14 digits. | يجب أن يتكون الرقم القومي من 14 رقمًا. |
| `INVALID_CENTURY` | National ID must start with 2 or 3. | يجب أن يبدأ الرقم القومي بالرقم 2 أو 3. |
| `INVALID_DATE` | The birth date in the National ID does not exist. | تاريخ الميلاد في الرقم القومي غير صحيح. |
| `FUTURE_DATE` | The birth date in the National ID is in the future. | تاريخ الميلاد في الرقم القومي يقع في المستقبل. |
| `INVALID_GOVERNORATE` | The governorate code in the National ID is not valid. | كود المحافظة في الرقم القومي غير صحيح. |
| `INVALID_CHECKSUM` | The National ID is not correct. Check the digits and try again. | الرقم القومي غير صحيح. يُرجى مراجعة الأرقام والمحاولة مرة أخرى. |

### Filter criteria

All criteria are optional, and an item must match all of them. Text ignores case.

| Criterion | Matches |
|---|---|
| `key` | Not a criterion: the property that holds the ID, for a list of objects. |
| `gender` | `"male"` or `"female"`. |
| `isAdult` | `true` for 18 or older, `false` for younger. |
| `ageFrom`, `ageTo` | Age range, inclusive. |
| `birthYear`, `birthYearFrom`, `birthYearTo` | One birth year, or a range, inclusive. |
| `birthDateFrom`, `birthDateTo` | Birth date range as `Date` objects, inclusive. |
| `governorateCode`, `governorates` | One governorate code, or a list of codes. |
| `region`, `regions` | One region, or a list of regions. |
| `insideEgypt` | `false` for people born abroad. |

## What the 14 digits mean

Example: `2 000520 21 0001 3`

| Digits | Example | Meaning |
|---|---|---|
| 1 | `2` | Century of birth: 2 for 1900 to 1999, 3 for 2000 to 2099. |
| 2 and 3 | `00` | Year of birth. |
| 4 and 5 | `05` | Month of birth. |
| 6 and 7 | `20` | Day of birth. |
| 8 and 9 | `21` | Governorate where the birth was registered, or 88 for a birth abroad. |
| 10 to 13 | `0001` | Serial number. The 13th digit is odd for males and even for females. |
| 14 | `3` | [Check digit](#the-check-digit). |

### Governorate codes

The region is a grouping used by this package for filtering. It is not part of the ID.

| Code | English | Arabic | Region |
|---|---|---|---|
| 1 | Cairo | القاهرة | `Cairo` |
| 2 | Alexandria | الإسكندرية | `Alexandria` |
| 3 | Port Said | بورسعيد | `Canal` |
| 4 | Suez | السويس | `Canal` |
| 11 | Damietta | دمياط | `Delta` |
| 12 | Dakahlia | الدقهلية | `Delta` |
| 13 | Sharqia | الشرقية | `Delta` |
| 14 | Qalyubia | القليوبية | `Cairo` |
| 15 | Kafr El Sheikh | كفر الشيخ | `Delta` |
| 16 | Gharbia | الغربية | `Delta` |
| 17 | Monufia | المنوفية | `Delta` |
| 18 | Beheira | البحيرة | `Alexandria` |
| 19 | Ismailia | الإسماعيلية | `Canal` |
| 21 | Giza | الجيزة | `Cairo` |
| 22 | Beni Suef | بني سويف | `UpperEgyptNorth` |
| 23 | Fayoum | الفيوم | `UpperEgyptNorth` |
| 24 | Minya | المنيا | `UpperEgyptNorth` |
| 25 | Asyut | أسيوط | `UpperEgyptMiddle` |
| 26 | Sohag | سوهاج | `UpperEgyptSouth` |
| 27 | Qena | قنا | `UpperEgyptSouth` |
| 28 | Aswan | أسوان | `UpperEgyptSouth` |
| 29 | Luxor | الأقصر | `UpperEgyptSouth` |
| 31 | Red Sea | البحر الأحمر | `UpperEgyptSouth` |
| 32 | New Valley | الوادي الجديد | `UpperEgyptMiddle` |
| 33 | Matrouh | مطروح | `Alexandria` |
| 34 | North Sinai | شمال سيناء | `Canal` |
| 35 | South Sinai | جنوب سيناء | `Canal` |
| 88 | Foreign | خارج مصر | `Foreign` |

## What the number does not tell you

- **The name** of the holder.
- **The address** or the current residence. The governorate code is where the birth was registered, and it does not change when the person moves.
- **When the card expires.** That date is printed on the card, not encoded in the number.
- **Whether the ID was ever issued.** A valid result means that the number is well formed. It does not prove that the number belongs to anyone, or to the person who typed it.

To verify an identity, use an official service. This package is not affiliated with any government entity.

## The check digit

The rule behind the 14th digit is **not officially published**. This package uses the modulo 11 rule found in public implementations:

1. Multiply the first 13 digits by the weights `2 7 6 5 4 3 2 7 6 5 4 3 2` and add the results.
2. Take the remainder of the sum divided by 11.
3. The check digit is 11 minus the remainder. If that gives 10 the check digit is 0, and if it gives 11 the check digit is 1.

Implementations disagree when the remainder is 0, which is the case for about 9% of IDs: some expect 1 and others expect 0. This package accepts both. `generateId()` avoids such IDs, so its results pass either way.

```js
import { validate } from "egypt-natid";

// Remainder 0: both digits are accepted.
validate("20001010200001"); // true
validate("20001010200000"); // true

// A wrong check digit, and the same ID without the check.
validate("20005202100014"); // false
validate("20005202100014", { checksum: false }); // true
```

A genuine ID could still break the rule. When rejecting one is costly, turn the check off with `{ checksum: false }`, or treat `INVALID_CHECKSUM` as a warning and let the user continue. It is always the last check, so it means that everything else is correct:

```js
import { validateDetailed } from "egypt-natid";

const result = validateDetailed("20005202100014");
result.valid || result.code === "INVALID_CHECKSUM"; // true
```

## CLI

Run it with `npx`, without installing anything:

```console
$ npx egypt-natid validate 20005202100013
✅ Valid National ID: 20005202100013
$ npx egypt-natid validate 20005202100014
❌ Invalid National ID: 20005202100014
$ npx egypt-natid validate 20005202100014 --json
{
  "valid": false,
  "code": "INVALID_CHECKSUM",
  "message": "The National ID is not correct. Check the digits and try again.",
  "messageAr": "الرقم القومي غير صحيح. يُرجى مراجعة الأرقام والمحاولة مرة أخرى."
}
$ npx egypt-natid generate --female --year 1900 --gov 1
🎉 Generated ID: 20005200100008
```

`filter` and `stats` take one or more IDs, or one JSON file that contains an array. With this `people.json`:

```json
[
  { "name": "Ahmed", "nid": "20005202100013" },
  { "name": "Mona", "nid": "20402290200005" }
]
```

```console
$ npx egypt-natid filter people.json --key nid --gender female
[
  {
    "name": "Mona",
    "nid": "20402290200005"
  }
]
$ npx egypt-natid stats 20005202100013 20402290200005
{
  "total": 2,
  "adults": 2,
  "males": 1,
  "females": 1,
  "insideEgypt": 2,
  "outsideEgypt": 0,
  "averageAge": 124,
  "governoratesDistribution": {
    "Giza": 1,
    "Alexandria": 1
  },
  "minAge": 122,
  "maxAge": 126,
  "minYear": 1900,
  "maxYear": 1904
}
```

Ages depend on the current date. The ones above are from December 2026.

| Command | Options |
|---|---|
| `validate <id>` | `--json`, `--no-checksum` |
| `analyze <id>` | `--no-checksum` |
| `generate` | `-y, --year`, `-m, --month`, `-d, --day`, `-g, --gov`, `--male`, `--female` |
| `filter <file or IDs>` | `--key`, `--adult true\|false`, `--gender`, `--region`, `--gov`, `--age-from`, `--age-to` |
| `stats <file or IDs>` | `--key` |

`analyze` prints the result of `parse()` as JSON. Every command has `--help`. The exit code is 1 for an invalid ID or an error, and 0 otherwise.

## Privacy

Everything runs locally, in your process or in the user's browser. The package makes no network requests, and nothing is sent anywhere or stored.

A national ID is personal data, and it reveals the birth date and gender. Collect it only when you need it, and [mask it in logs](#mask-ids-in-logs). An ID passed to the CLI may stay in your shell history.

## بالعربية

<div dir="rtl">

مكتبة للتحقق من الرقم القومي المصري واستخراج البيانات الموجودة فيه: تاريخ الميلاد والنوع والمحافظة. تعمل على Node.js وفي المتصفح، ولا تعتمد على أي مكتبات أخرى.

### التثبيت

<div dir="ltr">

```bash
npm install egypt-natid
```

</div>

### البداية السريعة

يمكن للمستخدم كتابة الرقم بالأرقام العربية أو الإنجليزية، والنتيجة تكون دائمًا بالأرقام الإنجليزية:

<div dir="ltr">

```js
import { ageOn, parse, validate, validateDetailed } from "egypt-natid";

validate("٢٠٠٠٥٢٠٢١٠٠٠١٣"); // true

const person = parse("٢٠٠٠٥٢٠٢١٠٠٠١٣");
person.nationalId; // "20005202100013"
person.birthDateISO; // "1900-05-20"
person.genderAr; // "ذكر"
person.governorate.nameAr; // "الجيزة"

validateDetailed("123").messageAr; // "يجب أن يتكون الرقم القومي من 14 رقمًا."

ageOn("20005202100013", "1918-10-01"); // 18
```

</div>

احفظ في قاعدة البيانات قيمة `nationalId` الراجعة من `parse()`، وليس النص الذي كتبه المستخدم، حتى لا يُسجَّل الرقم نفسه بأكثر من شكل. كل الأرقام في هذه الصفحة مُصطنعة لغرض الشرح.

### مثال: نموذج React

نموذج بسيط يعرض رسالة الخطأ بالعربية تحت الحقل. إذا كنت تستخدم React Hook Form وZod فستجد [مثالًا جاهزًا](#react-hook-form-with-zod-and-arabic-errors) في القسم الإنجليزي.

<div dir="ltr">

```tsx
import { useState } from "react";
import { validateDetailed } from "egypt-natid";

export function NationalIdForm({ onSave }: { onSave: (nationalId: string) => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function save() {
    const result = validateDetailed(value);
    setError(result.valid ? "" : result.messageAr);
    if (result.valid) onSave(result.data.nationalId);
  }

  return (
    <form
      dir="rtl"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <label htmlFor="nationalId">الرقم القومي</label>
      <input
        id="nationalId"
        dir="ltr"
        inputMode="numeric"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      {error && <p role="alert">{error}</p>}
      <button type="submit">حفظ</button>
    </form>
  );
}
```

</div>

### معنى أرقام الرقم القومي

يتكون الرقم القومي من 14 رقمًا، تُقرأ من اليسار إلى اليمين:

| الخانة | المعنى |
|---|---|
| 1 | قرن الميلاد: 2 لمواليد 1900 إلى 1999، و3 لمواليد 2000 إلى 2099 |
| 2 و3 | سنة الميلاد |
| 4 و5 | شهر الميلاد |
| 6 و7 | يوم الميلاد |
| 8 و9 | كود المحافظة التي سُجِّل فيها الميلاد، أو 88 لمن وُلد خارج مصر |
| 10 إلى 13 | رقم مسلسل، وآخر رقم فيه فردي للذكور وزوجي للإناث |
| 14 | رقم التحقق |

أكواد المحافظات كلها موجودة في [هذا الجدول](#governorate-codes).

### ما لا يخبرك به الرقم القومي

- اسم صاحب الرقم.
- عنوانه أو محل إقامته الحالي. كود المحافظة يدل على مكان تسجيل الميلاد، ولا يتغير إذا انتقل الشخص إلى محافظة أخرى.
- تاريخ انتهاء البطاقة، فهو مطبوع عليها وليس جزءًا من الرقم.
- هل صدر هذا الرقم فعلًا أم لا. المكتبة تتأكد من أن الرقم مكتوب بشكل سليم، لكنها لا تثبت أنه يخص شخصًا بعينه.

### أسئلة شائعة

**هل تُرسَل الأرقام إلى أي خادم؟**

لا. كل شيء يتم على جهازك أو داخل متصفح المستخدم، والمكتبة لا تتصل بالإنترنت.

**لماذا رُفض رقم قومي صحيح؟**

السبب غالبًا خطأ في كتابة أحد الأرقام. لكن طريقة حساب رقم التحقق غير منشورة رسميًا، ومن الممكن أن يخالفها رقم حقيقي. إذا كان رفض رقم حقيقي مشكلة في تطبيقك، فأوقف هذا الفحص بالخيار `{ checksum: false }`، أو اعرض للمستخدم تنبيهًا واتركه يُكمل عندما يكون الكود `INVALID_CHECKSUM`.

**كيف أحسب سن الطفل في أول أكتوبر للتقديم في المدارس؟**

استخدم `ageOn(id, "2026-10-01")`، وستحصل على السن بالسنوات الكاملة في هذا اليوم.

**هل يمكنني معرفة عنوان الشخص أو اسمه من الرقم؟**

لا، فهذه البيانات غير موجودة في الرقم.

**كيف أحصل على أرقام لتجربة تطبيقي؟**

استخدم `generateId()`، ولا تستخدم أرقام أشخاص حقيقيين في الاختبارات.

</div>

## Links

- [Changelog](CHANGELOG.md)
- Found a bug or have an idea? [Open an issue](https://github.com/mahmoudEbeid2/egyptian-national-id/issues). Please use synthetic IDs only, never a real one.
- License: [MIT](LICENSE)
- Author: Mahmoud Ebeid, [GitHub](https://github.com/mahmoudEbeid2) and [LinkedIn](https://www.linkedin.com/in/mahmoud-ebead/)
