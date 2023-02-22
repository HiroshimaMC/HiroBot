import { URLSearchParams } from "url";
import { Response } from "@core/utils/request/request.type";
import Logger from "@core/utils/logger";
import { getStringEnv } from "../env-variables";

type Method = "get" | "delete" | "post" | "put" | "patch";

interface RequestParams extends Omit<RequestInit, "method"> {
    query?: Record<string, string | string[]>
}

export const request = async <T>(method: Method, config: RequestParams = {}): Promise<Response<T>> => {
    let url = getStringEnv("API_URL");

    config.headers = {
        "authorization": getStringEnv("API_TOKEN"),
        ...config.headers
    };

    if (config.query) {
        const urlParams = new URLSearchParams(config.query);
        url = `${url}?${urlParams.toString()}`;
    }

    const res = await fetch(url, {
        method,
        ...config
    });

    if (!res.ok) {
        Logger.error("Fetch request failed :");
        console.log(method, url, config);

        return { success: false };
    }

    return {
        success: true,
        data: await res.json()
    }
}