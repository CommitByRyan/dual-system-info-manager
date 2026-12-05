import { supabase } from "@/supabase/client";
import type { EntryInput, InfoEntry } from "./types";

const ENTRY_COLUMNS = "id,user_id,title,content,created_at,updated_at";
export const ENTRY_TITLE_MAX = 50;
export const ENTRY_CONTENT_MAX = 2000;

type EntryRow = {
  id: string;
  user_id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

function mapEntry(row: EntryRow): InfoEntry {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function validateEntryInput(input: EntryInput): EntryInput {
  const title = input.title.trim();
  const content = input.content.trim();
  if (!title) throw new Error("信息标题不能为空");
  if (title.length > ENTRY_TITLE_MAX) throw new Error(`信息标题不能超过 ${ENTRY_TITLE_MAX} 字`);
  if (!content) throw new Error("信息内容不能为空");
  if (content.length > ENTRY_CONTENT_MAX) throw new Error(`信息内容不能超过 ${ENTRY_CONTENT_MAX} 字`);
  return { title, content };
}

export async function listEntriesByUser(userId: string): Promise<InfoEntry[]> {
  const { data, error } = await supabase
    .from("info_entries")
    .select(ENTRY_COLUMNS)
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapEntry);
}

export async function createEntry(userId: string, input: EntryInput): Promise<InfoEntry> {
  const payload = validateEntryInput(input);
  const { data, error } = await supabase
    .from("info_entries")
    .insert({ user_id: userId, title: payload.title, content: payload.content })
    .select(ENTRY_COLUMNS)
    .single();

  if (error) throw error;
  if (!data) throw new Error("信息保存失败，请重试");
  return mapEntry(data);
}

export async function updateEntry(id: string, input: EntryInput): Promise<InfoEntry> {
  const payload = validateEntryInput(input);
  const { data, error } = await supabase
    .from("info_entries")
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select(ENTRY_COLUMNS)
    .single();

  if (error) throw error;
  if (!data) throw new Error("信息更新失败，请重试");
  return mapEntry(data);
}

export async function deleteEntry(id: string): Promise<void> {
  const { data, error } = await supabase.from("info_entries").delete().eq("id", id).select("id");
  if (error) throw error;
  if (!data || data.length === 0) throw new Error("删除失败，可能已被移除或无权限");
}