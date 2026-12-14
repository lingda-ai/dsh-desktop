cmake_minimum_required(VERSION 3.5.0)
project(lingwu_sqlite)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_C_STANDARD 11)

# Vendored SQLite amalgamation compiled for the HarmonyOS sysroot.
add_library(sqlite3 STATIC vendor/sqlite3.c)
target_compile_options(sqlite3 PRIVATE
  -DSQLITE_THREADSAFE=1
  -DSQLITE_DEFAULT_WAL_SYNCHRONOUS=1
  -DSQLITE_OMIT_LOAD_EXTENSION
  -DSQLITE_ENABLE_FTS5
  -DSQLITE_USE_ALLOCA)
target_include_directories(sqlite3 PUBLIC vendor)

add_library(lingwu_sqlite SHARED sqlite_napi.cpp)
target_link_libraries(lingwu_sqlite PRIVATE sqlite3 libace_napi.z.so)
