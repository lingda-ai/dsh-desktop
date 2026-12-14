#include <string>
#include "napi/native_api.h"

static napi_value Hello(napi_env env, napi_callback_info info) {
    std::string payload = "lingwu-ohos-napi-ok";
    napi_value result;
    napi_create_string_utf8(env, payload.c_str(), payload.size(), &result);
    return result;
}

static napi_value Init(napi_env env, napi_value exports) {
    napi_value fn;
    napi_create_function(env, "hello", NAPI_AUTO_LENGTH, Hello, nullptr, &fn);
    napi_set_named_property(env, exports, "hello", fn);
    return exports;
}

static napi_module g_module = {1, 0, nullptr, Init, "hello", nullptr, {0}};

extern "C" __attribute__((constructor)) void RegisterModule(void) {
    napi_module_register(&g_module);
}
