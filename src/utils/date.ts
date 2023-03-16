import { Dayjs } from "dayjs";

export function dateFormat(date: Dayjs, separator = "-"): string {
    return date.format(`DD[${separator}]MM[${separator}]YYYY`);
}