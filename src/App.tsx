import { useEffect, useState } from 'react'

/* 
* As part of the benchmark launch we'd like to have an interactive leaderboard,
* preferably with a way to drill down to individual models on individual datasets. 
* - Benjamin
*/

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
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-6">
      <div className="bg-white dark:bg-gray-800 shadow-md dark:shadow-lg rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Med Reasoning LM Leaderboard</h1>
        </div>

        <div className="p-4 overflow-x-auto">
          <table className="table-auto border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700">
                {header.map((name, idx) => (
                  <th
                    key={idx}
                    className="px-4 py-3 text-left text-sm font-medium text-gray-600 dark:text-gray-200 uppercase tracking-wider"
                  >
                    {name}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    (rIdx % 2 === 0
                      ? "bg-white dark:bg-gray-800"
                      : "bg-gray-300 dark:bg-gray-900") +
                    " hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  }
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200 align-top"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default App
