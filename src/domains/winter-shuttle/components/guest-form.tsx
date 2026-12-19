import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const guestDescription =
  "여행별 연령과 모집 인원을 확인해요. 입력 정보는 이 브라우저에만 저장돼요.";
export function GuestForm({
  busy,
  onCancel,
  onLogin,
}: {
  busy: boolean;
  onCancel: () => void;
  onLogin: (gender: "male" | "female", age: number) => void;
}) {
  const [gender, setGender] = useState<"male" | "female">();
  const [age, setAge] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const first = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const valid = /^[1-9][0-9]{0,2}$/.test(age) && Number(age) <= 120;
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        if (!gender) first.current?.focus();
        else if (!valid) input.current?.focus();
        else if (!busy) onLogin(gender, Number(age));
      }}
    >
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">성별</legend>
        <div className="flex gap-2">
          {(["male", "female"] as const).map((g) => (
            <Button
              ref={g === "male" ? first : undefined}
              key={g}
              type="button"
              variant={gender === g ? "default" : "outline"}
              aria-pressed={gender === g}
              className="h-11 flex-1"
              onClick={() => setGender(g)}
            >
              {g === "male" ? "남성" : "여성"}
            </Button>
          ))}
        </div>
        {submitted && !gender && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            성별을 선택해 주세요.
          </p>
        )}
      </fieldset>
      <div>
        <label className="text-sm font-semibold" htmlFor="guest-age">
          만 나이
        </label>
        <Input
          id="guest-age"
          ref={input}
          inputMode="numeric"
          autoComplete="off"
          placeholder="숫자로 입력해 주세요"
          className="mt-2 h-11"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          aria-invalid={submitted && !valid}
          aria-describedby={submitted && !valid ? "age-error" : undefined}
        />
        {submitted && !valid && (
          <p id="age-error" role="alert" className="mt-2 text-sm text-destructive">
            {age ? "1부터 120까지 정수로 입력해 주세요." : "만 나이를 입력해 주세요."}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          className="h-12 flex-1"
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onCancel}
        >
          취소
        </Button>
        <Button className="h-12 flex-2" disabled={busy} type="submit">
          비회원 로그인
        </Button>
      </div>
    </form>
  );
}
