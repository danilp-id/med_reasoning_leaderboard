import { useEffect, useState } from 'react'

function App() {
  const [count, setCount] = useState(0)
  const [header, setHeader] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);

  useEffect(() => {
    (async () => {
      const r = await fetch("/data/leaderboard.txt")
      const text = await r.text();

      let data = text.split("\n");
      setHeader(data[0].split(/\s+/));

      let rows = [];
      for (const line of data.slice(2, data.length)) {
        const row = line.split(/\s+/);
        for (let i = 0; i < row.length; ++i) {
          row[i] = parseInt(row[i]) || parseFloat(row[i]) || row[i];
        }
        rows.push(row);
      }
      setRows(rows);
    })();
  }, [])

  return (
    <div className='m-auto w-fit'>
      <table className='m-auto'>
        <thead>
          <tr>{header.map((name) => <td>{name}</td>)}</tr>
        </thead>
        {rows.map((row) => 
          <tr>
            {row.map((data) => <td>{data}</td>)}
          </tr>
        )}
      </table>
    </div>
  )
}

export default App
