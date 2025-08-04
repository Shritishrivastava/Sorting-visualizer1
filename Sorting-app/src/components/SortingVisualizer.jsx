// SortingVisualizer.jsx
import React, { useState, useEffect } from "react";

const generateArray = (size) => {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 100) + 50);
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SortingVisualizer = () => {
  const [array, setArray] = useState([]);
  const [isSorting, setIsSorting] = useState(false);
  const [speed, setSpeed] = useState(50);
  const [customInput, setCustomInput] = useState("");
  const [selectedAlgo, setSelectedAlgo] = useState(null);
  const [comparisonIndices, setComparisonIndices] = useState([]);

  useEffect(() => {
    resetArray();
  }, []);

  const resetArray = () => {
    if (!isSorting) {
      setArray(generateArray(50));
      setSelectedAlgo(null);
      setComparisonIndices([]);
    }
  };

  const handleCustomInput = () => {
    if (!isSorting) {
      const values = customInput.split(',').map(Number).filter(n => !isNaN(n) && n > 0);
      if (values.length > 0) {
        setArray(values);
        setSelectedAlgo(null);
        setComparisonIndices([]);
      }
    }
  };

  const playBeep = () => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(440, ctx.currentTime);
    oscillator.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.05);
  };

  const animate = async (arr, indices) => {
    setArray([...arr]);
    setComparisonIndices(indices);
    playBeep();
    await sleep(speed);
  };

  const bubbleSort = async () => {
    setIsSorting(true);
    setSelectedAlgo("Bubble Sort");
    let arr = [...array];
    for (let i = 0; i < arr.length - 1; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        await animate(arr, [j, j + 1]);
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          await animate(arr, [j, j + 1]);
        }
      }
    }
    setComparisonIndices([]);
    setIsSorting(false);
  };

  const selectionSort = async () => {
    setIsSorting(true);
    setSelectedAlgo("Selection Sort");
    let arr = [...array];
    for (let i = 0; i < arr.length; i++) {
      let minIndex = i;
      for (let j = i + 1; j < arr.length; j++) {
        await animate(arr, [minIndex, j]);
        if (arr[j] < arr[minIndex]) {
          minIndex = j;
        }
      }
      if (minIndex !== i) {
        [arr[i], arr[minIndex]] = [arr[minIndex], arr[i]];
        await animate(arr, [i, minIndex]);
      }
    }
    setComparisonIndices([]);
    setIsSorting(false);
  };

  const insertionSort = async () => {
    setIsSorting(true);
    setSelectedAlgo("Insertion Sort");
    let arr = [...array];
    for (let i = 1; i < arr.length; i++) {
      let key = arr[i];
      let j = i - 1;
      while (j >= 0 && arr[j] > key) {
        arr[j + 1] = arr[j];
        j--;
        await animate(arr, [j + 1]);
      }
      arr[j + 1] = key;
      await animate(arr, [j + 1]);
    }
    setComparisonIndices([]);
    setIsSorting(false);
  };

  const mergeSort = async () => {
    setIsSorting(true);
    setSelectedAlgo("Merge Sort");
    let arr = [...array];
    await mergeSortHelper(arr, 0, arr.length - 1);
    setComparisonIndices([]);
    setIsSorting(false);

    async function mergeSortHelper(arr, l, r) {
      if (l >= r) return;
      const mid = Math.floor((l + r) / 2);
      await mergeSortHelper(arr, l, mid);
      await mergeSortHelper(arr, mid + 1, r);
      await merge(arr, l, mid, r);
    }

    async function merge(arr, l, mid, r) {
      const left = arr.slice(l, mid + 1);
      const right = arr.slice(mid + 1, r + 1);
      let i = 0, j = 0, k = l;
      while (i < left.length && j < right.length) {
        arr[k] = left[i] <= right[j] ? left[i++] : right[j++];
        await animate(arr, [k]);
        k++;
      }
      while (i < left.length) {
        arr[k++] = left[i++];
        await animate(arr, [k - 1]);
      }
      while (j < right.length) {
        arr[k++] = right[j++];
        await animate(arr, [k - 1]);
      }
    }
  };

  const quickSort = async () => {
    setIsSorting(true);
    setSelectedAlgo("Quick Sort");
    let arr = [...array];
    await quickSortHelper(arr, 0, arr.length - 1);
    setArray([...arr]);
    setComparisonIndices([]);
    setIsSorting(false);

    async function quickSortHelper(arr, low, high) {
      if (low < high) {
        let pi = await partition(arr, low, high);
        await quickSortHelper(arr, low, pi - 1);
        await quickSortHelper(arr, pi + 1, high);
      }
    }

    async function partition(arr, low, high) {
      let pivot = arr[high];
      let i = low - 1;
      for (let j = low; j < high; j++) {
        await animate(arr, [j, high]);
        if (arr[j] < pivot) {
          i++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          await animate(arr, [i, j]);
        }
      }
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      await animate(arr, [i + 1, high]);
      return i + 1;
    }
  };

  const complexityInfo = {
    "Bubble Sort": "Time: O(n²), Space: O(1)",
    "Selection Sort": "Time: O(n²), Space: O(1)",
    "Insertion Sort": "Time: O(n²), Space: O(1)",
    "Merge Sort": "Time: O(n log n), Space: O(n)",
    "Quick Sort": "Time: O(n log n), Space: O(log n)"
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-gray-900 via-black to-gray-800 text-white p-8 font-sans">
      <h1 className="text-5xl font-extrabold text-center text-cyan-300 drop-shadow-lg mb-12">🔢 Sorting Visualizer</h1>

      <div className="flex flex-wrap justify-center gap-3 mb-6">
        <input
          type="text"
          placeholder="Enter custom array, e.g. 23,45,12"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          className="text-white bg-gray-800 border border-gray-600 p-2 rounded-md w-64 shadow-md placeholder-gray-400 focus:outline-none"
          disabled={isSorting}
        />
        <button onClick={handleCustomInput} disabled={isSorting} className="bg-blue-500 hover:bg-blue-400 text-white px-4 py-2 rounded-md">Submit</button>
      </div>

      <div className="flex items-center justify-center mb-6">
        <label htmlFor="speedRange" className="mr-3 text-sm text-gray-300">Speed</label>
        <input
          type="range"
          id="speedRange"
          min="5"
          max="200"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-64 accent-cyan-500"
          disabled={isSorting}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-3 mb-6">
        <button onClick={resetArray} disabled={isSorting} className="bg-cyan-500 hover:bg-cyan-400 text-white px-5 py-2 rounded-xl shadow-md">New Array</button>
        <button onClick={bubbleSort} disabled={isSorting} className="bg-purple-600 hover:bg-purple-500 px-5 py-2 rounded-xl shadow-md">Bubble Sort</button>
        <button onClick={selectionSort} disabled={isSorting} className="bg-pink-600 hover:bg-pink-500 px-5 py-2 rounded-xl shadow-md">Selection Sort</button>
        <button onClick={insertionSort} disabled={isSorting} className="bg-green-600 hover:bg-green-500 px-5 py-2 rounded-xl shadow-md">Insertion Sort</button>
        <button onClick={mergeSort} disabled={isSorting} className="bg-yellow-500 hover:bg-yellow-400 px-5 py-2 rounded-xl shadow-md text-black">Merge Sort</button>
        <button onClick={quickSort} disabled={isSorting} className="bg-red-500 hover:bg-red-400 px-5 py-2 rounded-xl shadow-md">Quick Sort</button>
      </div>

      {selectedAlgo && (
        <div className="text-center text-lg mt-4 text-yellow-300">
          <p className="font-bold text-xl mb-1">{selectedAlgo}</p>
          <p>{complexityInfo[selectedAlgo]}</p>
        </div>
      )}

      <div className="flex items-end justify-center h-96 bg-gray-900 p-6 mt-8 border-2 border-yellow-500">
        {array.length === 0 ? (
          <p className="text-white">Array is empty!</p>
        ) : (
          array.map((value, idx) => (
            <div
              key={idx}
              style={{ height: `${value}px` }}
              className={`w-3 mx-0.5 rounded-t transition-all duration-300 ease-in-out ${comparisonIndices.includes(idx) ? 'bg-gradient-to-t from-rose-400 via-fuchsia-500 to-indigo-500' : 'bg-gradient-to-t from-cyan-400 to-blue-500'}`}
            ></div>
          ))
        )}
      </div>
    </div>
  );
};

export default SortingVisualizer;
