"use client";

import type { ProfileInput } from "@tripmate/shared";
import { useActionState } from "react";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { saveProfileAction, type ProfileFormState } from "../../actions";

type ProfileFormProps = {
  isNew: boolean;
  defaults: Required<ProfileInput>;
};

export function ProfileForm({ isNew, defaults }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(saveProfileAction, {} as ProfileFormState);
  const errors = state.fieldErrors ?? {};
  const values = { ...defaults, ...state.values };

  return (
    <form action={formAction} className="flex flex-col gap-space-lg" noValidate>
      <FormField id="name" label="Full name" error={errors.name}>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          defaultValue={values.name}
          aria-invalid={!!errors.name}
          aria-describedby="name-message"
          required
        />
      </FormField>

      <div className="grid gap-space-lg sm:grid-cols-2">
        <FormField id="homeCity" label="City you live in" error={errors.homeCity}>
          <Input
            id="homeCity"
            name="homeCity"
            placeholder="Poznań"
            autoComplete="address-level2"
            defaultValue={values.homeCity}
            aria-invalid={!!errors.homeCity}
            aria-describedby="homeCity-message"
            required
          />
        </FormField>

        <FormField id="country" label="Home country" error={errors.country}>
          <Input
            id="country"
            name="country"
            placeholder="Turkey"
            autoComplete="country-name"
            defaultValue={values.country}
            aria-invalid={!!errors.country}
            aria-describedby="country-message"
            required
          />
        </FormField>
      </div>

      <FormField id="university" label="University" optional error={errors.university}>
        <Input
          id="university"
          name="university"
          placeholder="Adam Mickiewicz University"
          defaultValue={values.university}
          aria-invalid={!!errors.university}
          aria-describedby="university-message"
        />
      </FormField>

      <FormField id="bio" label="Short bio" optional error={errors.bio} hint="Up to 300 characters">
        <Textarea
          id="bio"
          name="bio"
          maxLength={300}
          placeholder="Erasmus student who loves night trains and flea markets."
          defaultValue={values.bio}
          aria-invalid={!!errors.bio}
          aria-describedby="bio-message"
        />
      </FormField>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving…" : isNew ? "Save and continue" : "Save changes"}
      </Button>
    </form>
  );
}
