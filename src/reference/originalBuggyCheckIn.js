/**
 * Reference copy of the original buggy CheckIn component from Case Study No. 59.
 * Kept strictly as a non-mounted reference string for documentation and the safe Bug Lab.
 * NEVER mount this component directly because `setCount(0)` in the render body causes
 * an infinite re-render loop.
 */
export const ORIGINAL_BUGGY_CODE = `function CheckIn() {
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
}`
