<div align="center">
  <h1>🇪🇬 Egyptian National ID Validator & Parser 🇪🇬</h1>
  <p><strong>A Highly Optimized, Type-Safe Node.js/TypeScript Library for Parsing, Validating, Generating, Filtering, and Analyzing Egyptian National IDs.</strong></p>
  
  [![npm version](https://img.shields.io/npm/v/egypt-natid.svg?style=flat-square)](https://www.npmjs.org/package/egypt-natid)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
</div>

<br />

Welcome to the **comprehensive** Node.js and TypeScript library for processing Egyptian National IDs. 

Built with scalability, extreme edge-case handling, and Developer Experience (DX) in mind, `egypt-natid` is a reliable processing layer for modern Web and Backend applications whether you are building a Fintech KYC system, an E-commerce platform, a Healthcare app, or a vast HR database.

## ✨ Why Choose This Core?

- ⚡ **Extreme Performance**: Highly optimized algorithms capable of processing and validating 100,000+ IDs in milliseconds.
- 🛡️ **Strict Structural Validation**: Goes far beyond regex. It checks the length, the century digit, that the date of birth exists and is not in the future, the governorate code, and the check digit using a **modulo 11 rule** (see [About the check digit](#about-the-check-digit)).
- 🎛️ **Advanced Recursive Filtering**: Instantly sift through thousands of users! Search, map, and filter massive Arrays or Objects by age, exact birth dates, governorates, regions, or gender using our blazing fast case-insensitive filter engine.
- 🚀 **100% Type-Safe (TypeScript)**: Built from the ground up in strict TypeScript to provide beautiful exact autocomplete, extensive types (`Governorate`, `NationalIdAnalysis`), and absolute peace of mind.
- 🛠️ **All-in-One Toolkit**: Stop relying on 10 different snippets! Enjoy built-in Parsers, Generators (for your E2E tests), Bulk Statistical Analyzers, flexible Data Extractors, and even a CLI!
- 🎨 **Drop-in Form Schemas**: Ship faster! We expose ready-to-use Regex patterns and structured error maps that seamlessly plug directly into `zod`, `yup`, or `React Hook Form`.

---

## 🆚 Why Not Just Use Regex?

If you rely solely on Regular Expressions to validate Egyptian National IDs, you will accept many mistyped or malformed numbers. 

**Regex CANNOT:**
❌ Verify the **check digit** (a modulo 11 rule that catches most typing mistakes).
❌ Validate that the **Date of Birth actually exists** (e.g., preventing February 30th).
❌ Accurately calculate the user's **Age** or extract demographic data.
❌ Perform **Bulk Filtering** or **Statistical Aggregation**.

`egypt-natid` is not a simple regex utility; it is a full **Data-Processing Framework** built specifically for the Egyptian National ID.

---

### About the check digit

The algorithm behind the 14th digit is **not officially published**. This package uses a modulo 11 rule. Passing it means the number is consistent with that rule. It does not prove that the ID is real or was ever issued, and a genuine ID that does not follow the rule would be rejected.

---

## 📦 Installation

Install via your favorite package manager:

```bash
npm install egypt-natid
# or
yarn add egypt-natid
# or
pnpm add egypt-natid
```

---

## 📖 Table of Contents

1. [Basic Usage](#1-basic-usage-parsing--validating)
2. [Data Processing (Core)](#2-data-processing-core)
3. [Helper Utilities](#3-helper-utilities)
4. [Generating Dummy IDs](#4-generating-dummy-ids-for-testing)
5. [Form Validation (Regex)](#5-form-validation-regex)
6. [CLI Capabilities](#6-cli-capabilities)

---

## 1. Basic Usage (Parsing & Validating)

### 🧐 Validating an ID
Need to know if an ID is structurally valid and has a consistent check digit?

```javascript
import { validate } from "egypt-natid";

const isValid = validate("20001010100014");
console.log(isValid); // true

const isValid2 = validate("20001010100015");
console.log(isValid2); // false (Invalid check digit!)
```

### 🧹 Sanitizing IDs
If your users input IDs containing spaces, dashes, or Arabic numerals (٠-٩), you can effortlessly clean the string before processing.

```javascript
import { sanitize } from "egypt-natid";

const dirtyId = " 200010-101000١٤ ";
const cleanId = sanitize(dirtyId);

console.log(cleanId); // "20001010100014"
```

### 🧠 Parsing an ID
Extract all demographic information encoded in the National ID. All sample IDs in this README are synthetic (born 1900-01-01).

```javascript
import { parse } from "egypt-natid";

const data = parse("20001010100014"); 
/* 
Returns:
{
  nationalId: "20001010100014",
  birthDate: Date, // Local midnight (JSON.stringify may shift the day, use birthDateISO instead)
  birthDateISO: "1900-01-01", // Timezone-independent
  birthYear: 1900,
  birthMonth: 1,
  birthDay: 1,
  age: 126, // Calculated from today's date (126 during 2026)
  gender: "Male",
  governorate: { code: 1, nameEn: "Cairo", nameAr: "القاهرة", region: "Cairo" },
  region: "Cairo",
  insideEgypt: true,
  isAdult: true // >= 18
}
*/
```

---

## 2. Data Processing (Core)

If your database returns an array of thousands of IDs, the processing module allows you to filter, map, and analyze them blazingly fast.

### 🔍 Filtering

The `filter` function is incredibly flexible and case-insensitive. You can pass raw arrays of strings, or arrays of Objects!

```javascript
import { filter } from "egypt-natid";

const staffIds = ["20001010100014", "20001010200001", "invalid_id_here"];

// Get only Males
const males = filter(staffIds, { gender: "male" }); // Case-insensitive!
console.log(males); // ["20001010100014"]

// Get adults (18+) from Alexandria
const alexAdults = filter(staffIds, { 
    region: "alexandria", 
    ageFrom: 18 
});
console.log(alexAdults); // ["20001010200001"]
```

### 🎛️ Available Filter Properties
You can mix and match any of these properties inside your filter object!

| Property | Type | Description |
|-----------|---------|-------------|
| `isAdult` | `boolean` | Find people above or equal to 18 years old. |
| `gender` | `"Male" \| "Female"` | Filter by gender (Case-insensitive 🪄). |
| `region` | `string` | Filter by a single region (e.g. `"Cairo"`, `"Delta"`). |
| `regions` | `string[]` | Filter by multiple regions `["Cairo", "Canal"]`. |
| `governorateCode` | `number` | Filter by a specific Governorate code (e.g., `1` for Cairo). |
| `governorates` | `number[]` | Filter by an array of codes `[1, 2, 88]`. |
| `birthYear` | `number` | People born in a specific year (`1999`). |
| `birthYearFrom` | `number` | People born starting from a year (`2000`). |
| `birthYearTo` | `number` | People born up to a year (`2010`). |
| `birthDateFrom` | `Date` | People born after an exact JavaScript `Date` object. |
| `birthDateTo` | `Date` | People born before an exact JavaScript `Date` object. |
| `ageFrom` | `number` | Minimum age required. |
| `ageTo` | `number` | Maximum age limit. |
| `insideEgypt` | `boolean` | Whether they were born inside Egypt or abroad (code 88). |

**Filtering Arrays of Objects?** No problem. Just specify the `key` holding the ID!

```javascript
import { filter } from "egypt-natid";

const database = [
  { id: 1, fullname: "Ahmed", nid: "20001010100014" },
  { id: 2, fullname: "Mona", nid: "20001010200001" }
];

const menOfCairo = filter(database, { 
    key: "nid", // The property containing the ID
    gender: "male",
    region: "cairo" 
});

console.log(menOfCairo); // Returns the full Objects! [{ id: 1, fullname: "Ahmed", nid: "20001010100014" }]
```

### 🗺️ Mapping with Analysis
Sometimes you want to attach the extracted data directly to your Original Dataset! Use `mapWithAnalysis`.
It safely ignores items with invalid IDs instead of crashing!

```javascript
import { mapWithAnalysis } from "egypt-natid";

const enrichedData = mapWithAnalysis(database, "nid");
/* 
Returns a combined Object array:
[
  {
    id: 1,
    fullname: "Ahmed",
    nid: "20001010100014",
    analysis: { age: 126, gender: "Male", governorate: {...}, ... } // The full parse() result
  },
  {
    id: 2,
    fullname: "Mona",
    nid: "20001010200001",
    analysis: { age: 126, gender: "Female", governorate: {...}, ... }
  }
]
*/
```

An array of plain IDs works too. Each valid item becomes `{ nationalId, analysis }`:

```javascript
import { mapWithAnalysis } from "egypt-natid";

mapWithAnalysis(["20001010100014"]);
// [{ nationalId: "20001010100014", analysis: { ... } }]
```

### 📊 Bulk Statistics
Get instant demographics from an array of IDs. It safely skips invalid IDs without crashing.

```javascript
import { stats } from "egypt-natid";

const report = stats(staffIds);
/*
Returns:
{
  total: 2,
  adults: 2,
  males: 1,
  females: 1,
  insideEgypt: 2,
  outsideEgypt: 0,
  averageAge: 126,
  governoratesDistribution: { Cairo: 1, Alexandria: 1 },
  minAge: 126,
  maxAge: 126,
  minYear: 1900,
  maxYear: 1900
}
*/
```

---

## 3. Helper Utilities

Sometimes you just want a simple `boolean` answer without dealing with whole payload objects.

```javascript
import { 
    isMale, 
    isFemale, 
    isAdult, 
    isInsideEgypt, 
    isFromGovernorate, 
    isFromRegion 
} from "egypt-natid";

const id = "20001010100014";

isMale(id); // true
isFemale(id); // false
isAdult(id); // true
isInsideEgypt(id); // true
isFromGovernorate(id, 1); // true
isFromRegion(id, "cairo"); // true (Case-insensitive)
```

---

## 4. Generating Dummy IDs (For Testing)

If you are unit testing your application, you can programmatically generate National IDs that pass `validate()`.

> ⚠️ **Disclaimer:** Generated IDs are for testing purposes only and do not correspond to real individuals.

```javascript
import { generateId } from "egypt-natid";

const randomId = generateId(); // Totally random valid ID

const specificId = generateId({ 
    gender: "Female", 
    birthYear: 1999, 
    governorateCode: 2 // Alexandria
});

console.log(specificId); // 299XXXX02XXXXX (passes validate())
```

Generated birth dates are never in the future. Invalid options (month 13, February 30th, an unknown governorate, a year outside 1900 to today) throw a `RangeError`.

> ⚖️ **Legal Notice**
> 
> This library validates and parses Egyptian National IDs based on their structure and a modulo 11 check digit rule that is not officially published. It does **NOT** verify identities against any governmental authority or official database. The authors are **not** affiliated with any Egyptian government entity.

---

## 5. Form Validation (Regex)

Building a React, Vue, or Angular Frontend? We expose the strict validation tools.

```javascript
import { NationalIdRegex, NationalIdSchemaMap } from "egypt-natid";

// 1. Raw Regex Usage
const isValid = NationalIdRegex.test("20001010100014"); // true (format only, does not check the check digit)

// 2. Drop it in Zod!
import { z } from "zod";
const schema = z.string().regex(NationalIdSchemaMap.pattern, { 
    message: NationalIdSchemaMap.errorMessage 
});
```

---

## 6. CLI Capabilities

Run the CLI with `npx egypt-natid`:

```bash
# Validate an ID (exits with code 1 if it is invalid)
npx egypt-natid validate 20001010100014

# Analyze an ID
npx egypt-natid analyze 20001010100014

# Generate a mock ID for testing (--year, --month, --day, --gov, --male, --female)
npx egypt-natid generate --female --year 1995 --gov 1
```

`filter` and `stats` read a JSON file that contains an array of IDs or objects. Given `people.json`:

```json
[
  { "id": 1, "fullname": "Ahmed", "nid": "20001010100014" },
  { "id": 2, "fullname": "Mona", "nid": "20001010200001" }
]
```

```bash
# Keep adults only (use --adult false for minors, omit it for everyone)
npx egypt-natid filter people.json --key nid --adult true

# Get statistics
npx egypt-natid stats people.json --key nid
```

Omit `--key` when the file is a plain array of IDs. Errors go to stderr with exit code 1.

---

### 👨‍💻 Author

**Mahmoud Ebeid**
- 💼 [LinkedIn](https://www.linkedin.com/in/mahmoud-ebead/)
- 🐙 [GitHub](https://github.com/mahmoudEbeid2)

Designed with ❤️ to make Egyptian Software Engineering much easier.
