@echo off

call C:\Users\DELL\emsdk\emsdk_env.bat

set PATH=C:\Users\DELL\emsdk\upstream\emscripten;%PATH%

emcc.bat cpp/sorting.cpp ^
-o public/wasm/sorting.js ^
-s EXPORTED_FUNCTIONS="['_runSort','_getFlattenedStates','_getTotalFrames','_getArraySize','_clearStates','_malloc','_free']" ^
-s EXPORTED_RUNTIME_METHODS="['ccall','cwrap','HEAP32']" ^
-s ALLOW_MEMORY_GROWTH=1 ^
-s MODULARIZE=1 ^
-s EXPORT_NAME="SortingModule"

echo.
echo ===== Build Complete =====
pause
