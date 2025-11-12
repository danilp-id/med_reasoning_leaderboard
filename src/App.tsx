import { useEffect, useRef, useState } from 'react';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

/* 
* As part of the benchmark launch we'd like to have an interactive leaderboard,
* preferably with a way to drill down to individual models on individual datasets. 
* - Benjamin
*/

function App() {
  const [count, setCount] = useState(0);
  const [header, setHeader] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [selectedDataset, setSelectedDataset] = useState<string>('');
  const [models, setModels] = useState<string[]>([]);
  const [datasets, setDatasets] = useState<string[]>([]);

  // chart
  const [chartOptions, setChartOptions] = useState({
    responsive: true,
    aspectRatio: 3,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Model performance',
      },
    },
  })
  const [chartData, setChartData] = useState({
    labels: ["A", "B", "C", "D"],
    datasets: [
      {
        label: "avg",
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        data: [1,2,3,4]
      },
      {
        label: "logavg",
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
        data: [4,3,2,1]
      },
    ]
  })

  const [filteredRows, setFilteredRows] = useState<string[][]>([])

  useEffect(() => {
    setFilteredRows(rows.filter(row => {
      return (
        (selectedModel === '' || row[0].match(new RegExp(selectedModel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), "i"))) //&&
        //(selectedDataset === '' || row[1].match(new RegExp(selectedDataset, "i")))
      );
  }))
  }, [selectedModel]);

  useEffect(() => {
    setChartData({
      labels: filteredRows.map((x) => x[0]),
      datasets: [
        {
          label: "avg",
          backgroundColor: 'rgba(255, 99, 132, 0.5)',
          data: filteredRows.map((x) => x[1])
        },
        {
          label: "logavg",
          backgroundColor: 'rgba(53, 162, 235, 0.5)',
          data: filteredRows.map((x) => x[2])
        },
      ]
    })
    //console.log(filteredRows);
    // const labels = ;
    // const avgs = filteredRows.map()
    // //console.log('filteredRows', filteredRows);
  }, [filteredRows])

  const started = useRef(false);
  useEffect(() => {
    (async () => {
      const r = await fetch("/data/leaderboard.txt");
      const text = await r.text();

      let data = text.split("\n");
      setHeader(data[0].split(/\s+/));

      let rows = [];
      for (const line of data.slice(2)) {
        const row = line.split(/\s+/);
        for (let i = 0; i < row.length; ++i) {
          row[i] = parseInt(row[i]) || parseFloat(row[i]) || row[i];
        }
        rows.push(row);
      }
      setRows(rows);
      // Assuming column index 0 is models and 1 is datasets for illustration.
      setModels([...new Set(rows.map(row => row[0]))]);
      //setDatasets([...new Set(rows.map(row => row[1]))]);
      setDatasets(["Dataset A", "Dataset B", "Dataset C"]);

      const params = new URLSearchParams(window.location.search);
      const model = params.get('model');
      const dataset = params.get('dataset');
      if (model) {
        setSelectedModel(model);
      }
      if (dataset) {
        setSelectedDataset(dataset);
      }

      started.current = true;
    })();
  }, []);

  useEffect(() => {
    if (!started.current) return;
    const params = new URLSearchParams();
    if (selectedModel) {
      params.set('model', selectedModel);
    }
    if (selectedDataset) {
      params.set('dataset', selectedDataset);
    }
    window.history.pushState({}, '', `${window.location.pathname}?${params.toString()}`);
  }, [selectedModel, selectedDataset]);

  return (
    <div className="min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 p-6">
      <div className="m-auto mt-5 bg-white dark:bg-gray-800 shadow-md dark:shadow-lg rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Med Reasoning LLM Leaderboard</h1>
        </div>

        <div className="p-4">
          <div className="flex space-x-4 mb-4">
            <div className='flex-1'>
              <label className="block text-gray-600 dark:text-gray-200">Select Model</label>
              <input
                type="text"
                placeholder="Search model..."
                className="mt-1 p-1 block w-full border-gray-300 rounded-md shadow-sm dark:bg-gray-700"
                value={selectedModel}
                onChange={e => setSelectedModel(e.target.value)}
              />
              <select
                onChange={e => setSelectedModel(e.target.value)}
                value={selectedModel}
                className="mt-1 p-1 block w-full border-gray-300 rounded-md shadow-sm dark:bg-gray-700"
              >
                <option value="">All Models</option>
                {models.map((model, idx) => (
                  <option key={idx} value={model}>{model}</option>
                ))}
              </select>
            </div>

            <div className='flex-1'>
              <label className="block text-gray-600 dark:text-gray-200">Select Dataset</label>
              <input
                type="text"
                placeholder="Search dataset..."
                className="mt-1 p-1 block w-full border-gray-300 rounded-md shadow-sm dark:bg-gray-700"
                value={selectedDataset}
                onChange={e => setSelectedDataset(e.target.value)}
              />
              <select
                onChange={e => setSelectedDataset(e.target.value)}
                value={selectedDataset}
                className="mt-1 p-1 block w-full border-gray-300 rounded-md shadow-sm dark:bg-gray-700"
              >
                <option value="">All Datasets</option>
                {datasets.map((dataset, idx) => (
                  <option key={idx} value={dataset}>{dataset}</option>
                ))}
              </select>
            </div>
          </div>

          <Bar options={chartOptions} data={chartData} />
          <div className="overflow-x-auto">
            <table className="table-auto border-collapse w-full">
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
                {filteredRows.map((row, rIdx) => (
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
    </div>
  );
}

export default App;
