import client from "./client";
import { normalizeRanking, toList } from "../utils/data";

export async function getRanking(rango) {
  const { data } = await client.get("/ranking", {
    params: rango ? { rango } : undefined,
  });
  return toList(data).map(normalizeRanking);
}
