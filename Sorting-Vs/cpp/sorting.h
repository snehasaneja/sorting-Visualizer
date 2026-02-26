#ifndef SORTING_H
#define SORTING_H

#include <vector>

#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#endif

// ===============================
// Global State Storage
// ===============================

extern std::vector<std::vector<int>> states;
extern int arraySize;

// ===============================
// Sorting Algorithms
// ===============================

void bubbleSort(std::vector<int>& arr);
void selectionSort(std::vector<int>& arr);
void insertionSort(std::vector<int>& arr);
void mergeSort(std::vector<int>& arr, int left, int right);
void quickSort(std::vector<int>& arr, int low, int high);

// ===============================
// Helper Functions
// ===============================

void merge(std::vector<int>& arr, int left, int mid, int right);
int partition(std::vector<int>& arr, int low, int high);

// ===============================
// WASM Exposed Functions
// ===============================

extern "C" {

#ifdef __EMSCRIPTEN__
EMSCRIPTEN_KEEPALIVE
#endif
void runSort(int* arr, int size, int algorithmType);

#ifdef __EMSCRIPTEN__
EMSCRIPTEN_KEEPALIVE
#endif
int* getFlattenedStates();

#ifdef __EMSCRIPTEN__
EMSCRIPTEN_KEEPALIVE
#endif
int getTotalFrames();

#ifdef __EMSCRIPTEN__
EMSCRIPTEN_KEEPALIVE
#endif
int getArraySize();

#ifdef __EMSCRIPTEN__
EMSCRIPTEN_KEEPALIVE
#endif
void clearStates();

}

#endif
