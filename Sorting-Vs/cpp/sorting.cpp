#include "sorting.h"
#include <algorithm>

using namespace std;

// ===============================
// Global Variables
// ===============================

vector<vector<int>> states;
vector<int> flattened;
int arraySize = 0;

// ===============================
// Utility: Save Current State
// ===============================

void saveState(const vector<int>& arr) {
    states.push_back(arr);
}

// ===============================
// Sorting Algorithms
// ===============================

void bubbleSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
                saveState(arr);
            }
        }
    }
}

void selectionSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        int minIndex = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIndex])
                minIndex = j;
        }
        if (minIndex != i) {
            swap(arr[i], arr[minIndex]);
            saveState(arr);
        }
    }
}

void insertionSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;

        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
            saveState(arr);
        }
        arr[j + 1] = key;
        saveState(arr);
    }
}

// ===============================
// Merge Sort
// ===============================

void merge(vector<int>& arr, int left, int mid, int right) {
    vector<int> temp;
    int i = left, j = mid + 1;

    while (i <= mid && j <= right) {
        if (arr[i] <= arr[j])
            temp.push_back(arr[i++]);
        else
            temp.push_back(arr[j++]);
    }

    while (i <= mid) temp.push_back(arr[i++]);
    while (j <= right) temp.push_back(arr[j++]);

    for (int k = 0; k < temp.size(); k++) {
        arr[left + k] = temp[k];
        saveState(arr);
    }
}

void mergeSort(vector<int>& arr, int left, int right) {
    if (left >= right) return;

    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
}

// ===============================
// Quick Sort
// ===============================

int partition(vector<int>& arr, int low, int high) {
    int pivot = arr[high];
    int i = low - 1;

    for (int j = low; j < high; j++) {
        if (arr[j] < pivot) {
            i++;
            swap(arr[i], arr[j]);
            saveState(arr);
        }
    }

    swap(arr[i + 1], arr[high]);
    saveState(arr);
    return i + 1;
}

void quickSort(vector<int>& arr, int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}

// ===============================
// WASM Interface
// ===============================

extern "C" {

void runSort(int* arr, int size, int algorithmType) {

    clearStates();

    arraySize = size;

    vector<int> vec(arr, arr + size);
    saveState(vec); // initial state

    switch (algorithmType) {
        case 0:
            bubbleSort(vec);
            break;
        case 1:
            selectionSort(vec);
            break;
        case 2:
            insertionSort(vec);
            break;
        case 3:
            mergeSort(vec, 0, size - 1);
            break;
        case 4:
            quickSort(vec, 0, size - 1);
            break;
        default:
            bubbleSort(vec);
    }

    // Flatten states
    flattened.clear();
    for (auto& state : states) {
        flattened.insert(flattened.end(), state.begin(), state.end());
    }
}

int* getFlattenedStates() {
    return flattened.data();
}

int getTotalFrames() {
    return states.size();
}

int getArraySize() {
    return arraySize;
}

void clearStates() {
    states.clear();
    flattened.clear();
}

}
