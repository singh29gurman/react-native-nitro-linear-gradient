cmake_minimum_required(VERSION 3.13)
project(NitroLinearGradient)

set(CMAKE_VERBOSE_MAKEFILE ON)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Define the shared library with the JNI entry point (JNI_OnLoad).
add_library(NitroLinearGradient SHARED
  src/main/cpp/cpp-adapter.cpp
)

# Nitro autolinking adds NitroLinearGradientOnLoad.cpp, all generated C++ sources
# and headers, Folly compiler definitions, and links fbjni::fbjni,
# ReactAndroid::jsi, react-native-nitro-modules::NitroModules, and
# ReactAndroid::reactnative (or react_nativemodule_core on RN < 0.76).
include(${CMAKE_SOURCE_DIR}/../nitrogen/generated/android/NitroLinearGradient+autolinking.cmake)

find_library(LOG_LIB log)
target_link_libraries(
  NitroLinearGradient
  ${LOG_LIB}
)
