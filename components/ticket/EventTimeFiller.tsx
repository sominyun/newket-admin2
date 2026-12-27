import { Alert, Button, Label, TextInput } from "flowbite-react";
import { useState } from "react";
import type { TicketEventSchedule } from "../../src/api/types";

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const getWeekday = (day: string) =>
  WEEKDAYS[(new Date(`${day}T00:00`).getDay() + 6) % 7];

const parseTimes = (text: string) =>
  text
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map((time) => time.padStart(5, "0"));

export function EventTimeFiller({
  schedules,
  onChange,
}: {
  schedules: TicketEventSchedule[];
  onChange: (schedules: TicketEventSchedule[]) => void;
}) {
  const [weeklyTimes, setWeeklyTimes] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const emptySchedules = schedules.filter(({ day, time }) => day && !time);
  const weekdays = WEEKDAYS.filter((weekday) =>
    emptySchedules.some(({ day }) => getWeekday(day) === weekday),
  );

  if (emptySchedules.length === 0) return null;

  const handleRemoveEmpty = () => {
    const remaining = schedules.filter(({ day, time }) => !day || time);
    onChange(remaining.length > 0 ? remaining : [{ day: "", time: "" }]);
  };

  const handleFill = () => {
    const times = weekdays.flatMap((weekday) =>
      parseTimes(weeklyTimes[weekday] ?? ""),
    );

    if (times.length === 0 || times.some((time) => !TIME_PATTERN.test(time))) {
      setError("시간은 19:30 형식으로, 여러 개면 쉼표로 구분해 입력해주세요.");
      return;
    }

    setError(null);
    onChange(
      schedules.flatMap((schedule) => {
        if (!schedule.day || schedule.time) return [schedule];
        const filled = parseTimes(weeklyTimes[getWeekday(schedule.day)] ?? "");
        return filled.length > 0
          ? filled.map((time) => ({ day: schedule.day, time }))
          : [schedule];
      }),
    );
  };

  return (
    <Alert color="warning">
      <div className="space-y-3">
        <p>
          <strong>시간이 비어 있는 날짜가 {emptySchedules.length}건</strong>{" "}
          있습니다. 공지에 시간이 없어 비워 두었으니 확인해서 채워주세요.
        </p>

        {emptySchedules.length > weekdays.length && (
          <>
            <div className="grid grid-cols-2 gap-2">
              {weekdays.map((weekday) => (
                <div key={weekday} className="flex items-center gap-2">
                  <Label htmlFor={`time-${weekday}`}>{weekday}</Label>
                  <TextInput
                    id={`time-${weekday}`}
                    className="flex-1"
                    sizing="sm"
                    value={weeklyTimes[weekday] ?? ""}
                    onChange={(e) =>
                      setWeeklyTimes((prev) => ({
                        ...prev,
                        [weekday]: e.target.value,
                      }))
                    }
                    placeholder="예) 19:30"
                  />
                </div>
              ))}
            </div>
            {error && <p className="text-red-600">{error}</p>}
            <div className="flex gap-2">
              <Button
                type="button"
                size="xs"
                outline
                className="bg-white"
                onClick={handleFill}
              >
                요일별 시간 채우기
              </Button>
              <Button
                type="button"
                size="xs"
                color="light"
                onClick={handleRemoveEmpty}
              >
                시간 없는 날짜 삭제
              </Button>
            </div>
          </>
        )}
      </div>
    </Alert>
  );
}
