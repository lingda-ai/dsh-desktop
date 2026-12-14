// Lingwu SQLite NAPI module for HarmonyOS (arm64-v8a).
// Vendored SQLite amalgamation, no node-gyp, no V8 dependency.
#include <string>
#include <cstdio>
#include "napi/native_api.h"
#include "sqlite3.h"

namespace {

sqlite3* g_db = nullptr;

std::string LastError() {
    return g_db ? sqlite3_errmsg(g_db) : "database not open";
}

napi_value MakeString(napi_env env, const std::string& value) {
    napi_value out = nullptr;
    napi_create_string_utf8(env, value.c_str(), value.size(), &out);
    return out;
}

napi_value MakeBool(napi_env env, bool value) {
    napi_value out = nullptr;
    napi_get_boolean(env, value, &out);
    return out;
}

bool ReadString(napi_env env, napi_value value, std::string& out) {
    size_t length = 0;
    if (napi_get_value_string_utf8(env, value, nullptr, 0, &length) != napi_ok) return false;
    out.resize(length);
    return napi_get_value_string_utf8(env, value, &out[0], length + 1, &length) == napi_ok;
}

// open(path) -> boolean
napi_value Open(napi_env env, napi_callback_info info) {
    size_t argc = 1;
    napi_value args[1] = {nullptr};
    napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
    std::string path;
    if (argc < 1 || !ReadString(env, args[0], path)) return MakeBool(env, false);
    if (g_db) { sqlite3_close(g_db); g_db = nullptr; }
    if (sqlite3_open_v2(path.c_str(), &g_db, SQLITE_OPEN_READWRITE | SQLITE_OPEN_CREATE, nullptr) != SQLITE_OK) {
        if (g_db) { sqlite3_close(g_db); g_db = nullptr; }
        return MakeBool(env, false);
    }
    sqlite3_busy_timeout(g_db, 5000);
    sqlite3_exec(g_db, "PRAGMA journal_mode=WAL;", nullptr, nullptr, nullptr);
    return MakeBool(env, true);
}

// exec(sql) -> "" on success, error message otherwise
napi_value Exec(napi_env env, napi_callback_info info) {
    size_t argc = 1;
    napi_value args[1] = {nullptr};
    napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
    std::string sql;
    if (!g_db) return MakeString(env, "database not open");
    if (argc < 1 || !ReadString(env, args[0], sql)) return MakeString(env, "sql required");
    char* error = nullptr;
    if (sqlite3_exec(g_db, sql.c_str(), nullptr, nullptr, &error) != SQLITE_OK) {
        std::string message = error ? error : "exec failed";
        if (error) sqlite3_free(error);
        return MakeString(env, message);
    }
    return MakeString(env, "");
}

// query(sql) -> JSON array of rows, values stringified; errors are {"error": "..."}
napi_value Query(napi_env env, napi_callback_info info) {
    size_t argc = 1;
    napi_value args[1] = {nullptr};
    napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
    std::string sql;
    if (!g_db) return MakeString(env, "{\"error\":\"database not open\"}");
    if (argc < 1 || !ReadString(env, args[0], sql)) return MakeString(env, "{\"error\":\"sql required\"}");

    sqlite3_stmt* stmt = nullptr;
    if (sqlite3_prepare_v2(g_db, sql.c_str(), -1, &stmt, nullptr) != SQLITE_OK) {
        std::string payload = "{\"error\":\"" + LastError() + "\"}";
        return MakeString(env, payload);
    }
    std::string json = "[";
    bool first = true;
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        if (!first) json += ",";
        first = false;
        json += "{";
        int columns = sqlite3_column_count(stmt);
        for (int i = 0; i < columns; i += 1) {
            if (i > 0) json += ",";
            json += "\"";
            json += sqlite3_column_name(stmt, i);
            json += "\":";
            const unsigned char* text = sqlite3_column_text(stmt, i);
            json += text ? ("\"" + std::string(reinterpret_cast<const char*>(text)) + "\"") : "null";
        }
        json += "}";
    }
    sqlite3_finalize(stmt);
    json += "]";
    return MakeString(env, json);
}

// close() -> void
napi_value Close(napi_env env, napi_callback_info info) {
    if (g_db) { sqlite3_close(g_db); g_db = nullptr; }
    napi_value undefined = nullptr;
    napi_get_undefined(env, &undefined);
    return undefined;
}

napi_value Version(napi_env env, napi_callback_info info) {
    return MakeString(env, sqlite3_libversion());
}

napi_value Init(napi_env env, napi_value exports) {
    const napi_property_descriptor properties[] = {
        {"open", nullptr, Open, nullptr, nullptr, nullptr, napi_default, nullptr},
        {"exec", nullptr, Exec, nullptr, nullptr, nullptr, napi_default, nullptr},
        {"query", nullptr, Query, nullptr, nullptr, nullptr, napi_default, nullptr},
        {"close", nullptr, Close, nullptr, nullptr, nullptr, napi_default, nullptr},
        {"version", nullptr, Version, nullptr, nullptr, nullptr, napi_default, nullptr}
    };
    napi_define_properties(env, exports, sizeof(properties) / sizeof(properties[0]), properties);
    return exports;
}

napi_module g_module = {1, 0, nullptr, Init, "sqlite", nullptr, {0}};

}  // namespace

extern "C" __attribute__((constructor)) void RegisterLingwuSqlite(void) {
    napi_module_register(&g_module);
}
