"use client";

import { useRef, useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, TextInput } from "@/components/ui/field";
import { useFinance } from "@/features/finance/finance-provider";
import { resizeToAvatar } from "@/lib/image";

const MAX_NAME_LENGTH = 50;

export function ProfileCard() {
  const { state, dispatch } = useFinance();
  const { name, avatar } = state.profile;
  const [draft, setDraft] = useState(name);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const dirty = draft.trim() !== name;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty) return;
    dispatch({ type: "profile/update", patch: { name: draft.trim() } });
  }

  async function onPickFile(file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      dispatch({ type: "profile/update", patch: { avatar: await resizeToAvatar(file) } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "อัปโหลดรูปไม่สำเร็จ");
    } finally {
      // ให้เลือกไฟล์เดิมซ้ำได้
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <Card as="article">
      <CardHeader title="โปรไฟล์" description="ชื่อและรูปที่แสดงในแถบเมนู" />

      <div className="flex items-center gap-gutter-md">
        <Avatar name={draft || name} src={avatar} className="size-16 text-headline-md" />
        <div className="flex flex-wrap gap-gutter-sm">
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="เลือกรูปโปรไฟล์"
            onChange={(e) => onPickFile(e.target.files?.[0])}
          />
          <Button variant="secondary" compact icon="upload" onClick={() => fileInput.current?.click()}>
            {avatar ? "เปลี่ยนรูป" : "อัปโหลดรูป"}
          </Button>
          {avatar && (
            <Button
              variant="ghost"
              compact
              onClick={() => dispatch({ type: "profile/update", patch: { avatar: null } })}
            >
              ลบรูป
            </Button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="font-body text-body-sm text-error">
          {error}
        </p>
      )}

      <form onSubmit={onSubmit} className="flex flex-col gap-gutter-sm">
        <Field label="ชื่อที่แสดง">
          <TextInput
            value={draft}
            maxLength={MAX_NAME_LENGTH}
            placeholder="เช่น ต้นกล้า"
            onChange={(e) => setDraft(e.target.value)}
          />
        </Field>
        <div className="flex justify-end">
          <Button type="submit" compact disabled={!dirty}>
            บันทึกชื่อ
          </Button>
        </div>
      </form>
    </Card>
  );
}
