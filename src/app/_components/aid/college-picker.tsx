"use client";

import { Field, fieldClass } from "~/app/_components/ui/field";
import { US_STATES } from "~/lib/us-states";
import { api } from "~/trpc/react";

export type CollegeValue = {
  state: string;
  collegeId: string;
  collegeName: string;
  major: string;
};

type CollegePickerProps = {
  value: CollegeValue;
  onChange: (value: CollegeValue) => void;
};

export function CollegePicker({ value, onChange }: CollegePickerProps) {
  const colleges = api.aid.colleges.useQuery(
    { state: value.state },
    { enabled: value.state.length === 2 },
  );
  const majors = api.aid.majors.useQuery(
    { collegeId: value.collegeId },
    { enabled: value.collegeId.length > 0 },
  );

  const pickState = (state: string) =>
    onChange({ state, collegeId: "", collegeName: "", major: "" });

  const pickCollege = (collegeId: string) => {
    const college = colleges.data?.find((c) => c.id === collegeId);
    onChange({
      ...value,
      collegeId,
      collegeName: college?.name ?? "",
      major: "",
    });
  };

  return (
    <div className="gap-gutter grid sm:grid-cols-2">
      <Field label="State">
        <select
          className={fieldClass}
          value={value.state}
          onChange={(e) => pickState(e.target.value)}
        >
          <option value="">Select state</option>
          {US_STATES.map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="College"
        hint={
          colleges.isError
            ? "Could not load"
            : colleges.isFetching
              ? "Loading…"
              : undefined
        }
      >
        <select
          className={fieldClass}
          value={value.collegeId}
          disabled={!value.state || colleges.isPending}
          onChange={(e) => pickCollege(e.target.value)}
        >
          <option value="">Select college</option>
          {colleges.data?.map((college) => (
            <option key={college.id} value={college.id}>
              {college.name}
            </option>
          ))}
        </select>
      </Field>

      <div className="sm:col-span-2">
        <Field
          label="Major"
          hint={
            majors.isError
              ? "Could not load"
              : majors.isFetching
                ? "Loading…"
                : undefined
          }
        >
          <select
            className={fieldClass}
            value={value.major}
            disabled={!value.collegeId || majors.isPending}
            onChange={(e) => onChange({ ...value, major: e.target.value })}
          >
            <option value="">Select major</option>
            {majors.data?.map((major) => (
              <option key={major.name} value={major.name}>
                {major.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </div>
  );
}
