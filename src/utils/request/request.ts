import { URLSearchParams } from "url";
import fetch, { RequestInit } from "node-fetch";
import { Response } from "@core/utils/request/request.type";
import { getStringEnv } from "../env-variables";

type Method = "get" | "delete" | "post" | "put" | "patch";

interface RequestParams extends Omit<RequestInit, "method"> {
    query?: Record<string, string | string[]>
}

export const request = async <T>(method: Method, endpoint: string, config: RequestParams = {}): Promise<Response<T>> => {
    let url = getStringEnv("API_URL") + endpoint;

    config.headers = {
        "authorization": getStringEnv("API_TOKEN"),
        "content-type": "application/json",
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


    if (!res.ok) return { success: false };

    return {
        success: true,
        data: await res.json() as any
    }
}