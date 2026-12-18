# Case Study No. 59: StateBug – Fixing Stale State in a Plantation-Drive Check-In Panel

**Course:** Full Stack Development – I  
**Repository:** https://github.com/NarayanYadav611/react-state-management

---

## 1. Project Introduction
**StateBug** is a React state-management case study that diagnoses and resolves critical `useState`, immutability, rendering, and validation bugs in an NGO's **Plantation-Drive Check-In Panel**. It also includes an isolated **Original Bug Lab** so learners can safely observe the original stale-state and array-mutation bugs side-by-side with the corrected implementation.

---

## 2. Background & Scenario
An NGO uses a small React application at its tree-plantation drives to check in volunteers and count saplings planted. Volunteers reported three major problems:
1. The `+2 saplings` counter sometimes increases by `1` instead of `2`.
2. New volunteer names do not appear in the list immediately after clicking **Check in**.
3. The page freezes as soon as it loads.

---

## 3. Problem Statement & Objectives

### Problem Statement
The legacy `CheckIn` component violates core React state-management rules: it relies on stale state snapshots, mutates arrays in place, reuses the same array reference, calls a state setter unconditionally during rendering, omits `onChange` and `key` props, and lacks input validation.

### Objectives
- Identify and document at least eight state-management and rendering bugs in the original code.
- Refactor the application into a clean parent-child component architecture (`App`, `CheckInForm`, `VolunteerList`, `SaplingCounter`).
- Implement functional state updates, immutable array updates, controlled inputs, unique stable keys, and blank/duplicate validation.
- Build a safe educational demonstration of the original bugs without freezing the browser.
- Verify everything with automated Vitest + React Testing Library tests and a clean Vite production build.

---

## 4. Features
- **Volunteer Check-In (`CheckInForm` + `VolunteerList`):** Controlled input, whitespace trimming, rejection of empty/whitespace-only names and case-insensitive duplicates (`Rahul`, `rahul`, `RAHUL`), input clearing on success, unique stable IDs (`volunteer.id`), empty-state message, and accessible `alert`/`status` feedback.
- **Sapling Counter (`SaplingCounter`):** Shared parent `count` state initialized to `0`, `+2 Saplings` quick-increment button using functional updates, and **Manual Sapling Entry** accepting positive whole numbers (rejecting empty, `0`, negative, decimal, and non-numeric inputs) and clearing on success.
- **Original Bug Lab (`BugDemoPanel`):** Safe, isolated demonstrations of the stale-state counter bug and `names.push()` mutation bug side-by-side with their corrected implementations, plus a safe explanation of render-phase `setCount(0)`.

---

## 5. Requirements & Prerequisites
- **Runtime:** Node.js `v18+` (tested on `v26.13.0`) and npm `v9+` (tested on `11.20.0`).
- **Browser:** Any modern Chromium, Firefox, or Safari browser.
- **Functional Requirements:**
  1. Centralized state in `App.jsx` passed down via props.
  2. Functional updates (`prevCount => prevCount + 2`, `prevCount => prevCount + parsed`) and immutable array updates (`[...prevNames, newVolunteer]`).
  3. Clean green-and-white responsive UI with zero console errors or React key warnings.

---

## 6. Technology Stack
- **Frontend:** React 19 (`useState`), Vite 8, CSS3
- **Testing:** Vitest 5, React Testing Library, `@testing-library/user-event`, `jsdom`
- **Linting:** `oxlint`
- **Version Control:** Git & GitHub

---

## 5. Project Structure

```text
Full stack /
├── docs/
│   ├── BUG_ANALYSIS.md
│   └── VIVA_PREPARATION.md
├── public/
├── screenshots/
│   ├── 01-original-stale-state-bug.png
│   ├── 02-original-array-mutation-bug.png
│   ├── 03-initial-dashboard.png
│   ├── 04-counter-one-click.png
│   ├── 05-counter-multiple-clicks.png
│   ├── 06-volunteer-registered.png
│   ├── 07-multiple-volunteers.png
│   ├── 08-blank-name-validation.png
│   ├── 09-duplicate-name-validation.png
│   ├── 10-input-cleared-after-registration.png
│   ├── 11-final-completed-dashboard.png
│   ├── 12-manual-sapling-entry.png
│   └── 13-manual-sapling-validation.png
├── src/
│   ├── components/
│   │   ├── BugDemoPanel.jsx
│   │   ├── CheckInForm.jsx
│   │   ├── SaplingCounter.jsx
│   │   └── VolunteerList.jsx
│   ├── reference/
│   │   └── originalBuggyCheckIn.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── App.test.jsx
│   └── setup.js
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

---

## 6. Original Buggy Code

```jsx
function CheckIn() {
    const [count, setCount] = useState(0);
    const [names, setNames] = useState([]);
    const [name, setName] = useState("");

    function addTwo() {
        setCount(count + 1);
        setCount(count + 1);
    }

    function addName() {
        names.push(name);
        setNames(names);
    }

    setCount(0);

    return (
        <div>
            <input value={name} />

            <button onClick={addTwo}>
                +2 saplings
            </button>

            <button onClick={addName}>
                Check in
            </button>

            <ul>
                {names.map(n => <li>{n}</li>)}
            </ul>

            <p>Total: {count}</p>
        </div>
    );
}
```

---

## 7. Bugs Identified, Symptoms & Root Causes
*(See [docs/BUG_ANALYSIS.md](./docs/BUG_ANALYSIS.md) for the complete line-by-line breakdown.)*

| # | Bug | Symptom | Root Cause / Rule Violated |
| --- | --- | --- | --- |
| 1 | **Stale state updates** (`setCount(count + 1)` twice) | Counter increases by `1` instead of `2` | Both calls read the same `count` snapshot from the current render |
| 2 | **Direct array mutation** (`names.push(name)`) | Volunteer list does not update immediately | Mutates state in place instead of creating a new array |
| 3 | **Reusing same array reference** (`setNames(names)`) | React skips re-rendering | `Object.is(prevNames, names)` is `true` |
| 4 | **State setter during render** (`setCount(0)` in body) | Resets `count` to `0`, repeated renders, or *"Too many re-renders"* error | Unconditional setter during render violates render purity (even if `Object.is(0, 0)` bails out initially, non-zero updates trigger render-phase loops/resets) |
| 5 | **Missing `onChange` handler** (`<input value={name} />`) | Cannot type into the input box | Controlled input has `value` without `onChange` |
| 6 | **Missing unique `key` prop** (`names.map(n => <li>{n}</li>)`) | Console warning & reconciliation issues | List items need stable unique keys |
| 7 | **Missing blank-name validation** | Empty or whitespace names are accepted | No `.trim()` check before adding |
| 8 | **Missing duplicate-name validation** | Duplicate names (`Rahul`, `rahul`) allowed | No case-insensitive `.some()` check |
| 9 | **Input not cleared on check-in** (bonus) | Typed name stays in the input box | `setName('')` is never called after success |

---

## 8. Corrected Implementation & Core React Concepts

### `useState` & Functional Updates
State is initialized once in `App.jsx`:
```jsx
const [count, setCount] = useState(0)
const [names, setNames] = useState([])
const [name, setName] = useState('')
const [manualSaplings, setManualSaplings] = useState('')
```
The Sapling Counter supports two methods sharing the same `count` state in `App.jsx`, both using **pure functional updaters**:
1. **Quick Increment (`+2 Saplings`)**:
   ```jsx
   function handleAddTwo() {
     setCount((prevCount) => prevCount + 2)
   }
   ```
2. **Manual Sapling Entry (`Add Saplings`)**:
   Accepts only positive whole numbers (rejecting empty input, `0`, negative numbers, and decimals), adds the entered number to the existing total, and clears the manual input on success:
   ```jsx
   setCount((prevCount) => prevCount + parsed)
   setManualSaplings('')
   ```
`prevCount` always represents the latest queued state value, so `+2` clicks and manual entries combine accurately without stale snapshots.

### State Immutability & Spread Operator
Instead of `names.push(name)`, we create a brand-new array reference with the spread operator:
```jsx
setNames((prevNames) => [...prevNames, newVolunteer])
```
Because `[...prevNames, newVolunteer]` is a new array in memory, `Object.is(prevNames, nextNames)` returns `false` and React re-renders immediately.

### Controlled Inputs
`CheckInForm.jsx` binds the input's `value` to `App`'s `name` state and forwards changes via `onNameChange`:
```jsx
<input
  id="volunteer-name-input"
  type="text"
  value={name}
  onChange={onNameChange}
/>
```

### Props & Component Architecture
All state lives in `App.jsx` (single source of truth) and flows down via props:
- **`App.jsx`**: Owns `count`, `names`, `name`, `feedback`, `manualSaplings`, `counterFeedback`, and `activeTab`; implements `handleAddTwo`, `handleManualSaplingsChange`, `handleAddManualSaplings`, `handleNameChange`, and `handleCheckIn`.
- **`CheckInForm.jsx`**: Controlled input, **Check In** button, and validation feedback (`role="alert"` / `role="status"`).
- **`VolunteerList.jsx`**: Renders volunteers with `key={volunteer.id}` or an empty-state message.
- **`SaplingCounter.jsx`**: Displays `count`, triggers `onAddTwo`, and renders the Manual Sapling Entry form (`manualSaplings`, `onManualSaplingsChange`, `onAddManualSaplings`, `counterFeedback`).
- **`BugDemoPanel.jsx`**: Safely demonstrates the stale-state and array-mutation bugs alongside their corrected implementations.

### React Keys
Each volunteer receives a unique ID (`createVolunteerId()`), used as a stable key:
```jsx
<li key={volunteer.id} className="volunteer-item">
```
We avoid array indexes so list reconciliation stays reliable.

---

## 9. React Render Cycle & Infinite Re-Render Explanation
1. **Component execution:** React calls `App()` to compute what the UI should look like.
2. **JSX rendering:** The function returns JSX describing the DOM elements.
3. **React reconciliation:** React compares the new Virtual DOM against the previous one.
4. **DOM commit:** React applies only the minimal changes to the real browser DOM.
5. **State update:** A user event (like clicking `+2 Saplings`) calls a setter (`setCount`).
6. **Re-render:** React schedules a new render with the updated state snapshot.

When `setCount(0)` is placed directly inside the component body, it executes during step 1 on **every** render. While `Object.is(0, 0)` may bail out when `count` is already `0`, any non-zero state change causes `setCount(0)` to reset state during render and trigger repeated render-phase updates:

```text
Component renders
       ↓
Unconditional setCount(0) executes
       ↓
Resets count / schedules render-phase update
       ↓
Component renders again
       ↓
Repeated rendering or "Too many re-renders" error
```

---

## 10. Analytical Questions & Answers

### 1. Why does calling `setCount(count + 1)` twice increase the count by only one?
During a single render, `count` is a fixed **state snapshot** (for example, `0`). Both `setCount(count + 1)` calls read that same `0` snapshot and evaluate to `setCount(1)`. React **batches** both updates from the click handler and renders `count` as `1`. Using a **functional update** (`setCount(prevCount => prevCount + 2)`) reads the latest queued state and solves the problem.

### 2. Why does React not re-render when `names.push(name)` is followed by `setNames(names)`?
`push()` performs **direct mutation** on the existing array, keeping the exact same **array reference** in memory. React checks for state changes using **`Object.is(prevNames, names)`**, which returns `true` because both point to the same array. React therefore assumes nothing changed and skips re-rendering. Using the **spread operator** (`setNames(prevNames => [...prevNames, newVolunteer])`) preserves **state immutability** and gives React a new reference.

### 3. What is the purpose of the `key` prop, and what would be a good key for a volunteer?
The `key` prop helps **React list reconciliation** uniquely identify which items were added, changed, or removed between renders. Keys must be **unique** among siblings and **stable** across renders. **Array indexes** are poor keys because inserting, deleting, or reordering items shifts indexes and can corrupt component state. A **unique volunteer ID** (such as `volunteer.id` generated via `crypto.randomUUID()`) is the right key.

---

## 11. Testing Strategy & Actual Test Results

Automated tests are written in [tests/App.test.jsx](./tests/App.test.jsx) using **Vitest** and **React Testing Library**.

### Command Executed
```bash
npm test
```

### Actual Results
- **Test Files:** `1 passed (1)` (`tests/App.test.jsx`)
- **Tests:** `29 passed (29)`
- **Lint (`npm run lint`):** `0 warnings, 0 errors`
- **Production Build (`npm run build`):** `dist/` built cleanly in `57ms`
- **Real Browser E2E Check:** 24-step user flow + 375px mobile overflow check passed with `0` console errors, `0` console warnings, and `0` page errors.

All 29 automated scenarios pass, including initial zero state, single/multiple/rapid `+2` clicks, manual positive whole-number entry (`10`, `+2` then `15`, `10` then `+2`, `8 + 15 + 2 = 25`), rejection of `0`, negative values, decimals, scientific notation, and empty manual input, manual input clearing on success, immediate volunteer display, blank/whitespace rejection, case-insensitive duplicate rejection (`Rahul`, `rahul`, `RAHUL`), volunteer input clearing, props verification, bounded render count, accessible `alert`/`status` roles, and zero missing-key or unexpected console errors.

---

## Application Screenshots

### Original Bugs
![Original Stale-State Bug](screenshots/01-original-stale-state-bug.png)
*Figure 1: Safe demonstration of the stale-state counter bug (`+1` instead of `+2` per click).*

![Original Array Mutation Bug](screenshots/02-original-array-mutation-bug.png)
*Figure 2: Safe demonstration of `names.push()` mutating the array in place without triggering a React re-render.*

### Dashboard
![Initial Dashboard](screenshots/03-initial-dashboard.png)
*Figure 3: Corrected Plantation-Drive Check-In Panel on initial load (`0` saplings and empty volunteer list).*

### Sapling Counter
![Counter After One Click](screenshots/04-counter-one-click.png)
*Figure 4: Sapling counter after a single `+2 Saplings` click (`Total = 2`).*

![Counter After Multiple Clicks](screenshots/05-counter-multiple-clicks.png)
*Figure 5: Sapling counter after multiple `+2 Saplings` clicks (`Total = 6`).*

![Manual Sapling Entry](screenshots/12-manual-sapling-entry.png)
*Figure 6: Manual sapling entry adding `15` saplings to `8` (`Total = 23`) and clearing the manual input.*

### Volunteer Registration
![Volunteer Registered](screenshots/06-volunteer-registered.png)
*Figure 7: Successful volunteer registration (`Rahul`) appearing immediately in the list.*

![Multiple Volunteers](screenshots/07-multiple-volunteers.png)
*Figure 8: Multiple registered volunteers displayed with unique, stable keys.*

![Input Cleared After Registration](screenshots/10-input-cleared-after-registration.png)
*Figure 9: Volunteer input automatically cleared after trimming and registering `Priya`.*

### Input Validation
![Blank-Name Validation](screenshots/08-blank-name-validation.png)
*Figure 10: Validation alert rejecting blank or whitespace-only volunteer submissions.*

![Duplicate-Name Validation](screenshots/09-duplicate-name-validation.png)
*Figure 11: Case-insensitive duplicate rejection (`rahul` rejected while `Rahul` is already registered).*

![Manual Sapling Validation](screenshots/13-manual-sapling-validation.png)
*Figure 12: Manual sapling validation rejecting decimal input (`2.5`) without modifying the total.*

### Final Application
![Final Completed Dashboard](screenshots/11-final-completed-dashboard.png)
*Figure 13: Final completed dashboard showing registered volunteers and updated sapling total.*

---

## 13. Installation & Execution Instructions

```bash
# 1. Clone the repository
git clone https://github.com/NarayanYadav611/react-state-management.git
cd react-state-management

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Run automated tests
npm test

# 5. Run linter and production build
npm run lint
npm run build
```

---

## 14. Conclusion
By applying React's core state rules—functional updates (`prevCount => prevCount + 2`), immutable array updates (`[...prevNames, newVolunteer]`), pure rendering without render-time setters, controlled inputs, unique keys, and clear validation—the Plantation-Drive Check-In Panel now behaves predictably under rapid clicks and real-world volunteer registration.

**GitHub Repository:** https://github.com/NarayanYadav611/react-state-management
