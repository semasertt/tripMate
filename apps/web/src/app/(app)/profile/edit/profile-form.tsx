"use client";

import { AtSign, Lock, MessageCircle } from "lucide-react";
import { useActionState } from "react";
import { GENDER_LABELS, GENDERS, TRAVEL_STYLE_LABELS, TRAVEL_STYLES } from "@tripmate/shared";
import { FormAlert } from "@/components/form-alert";
import { FormField } from "@/components/form-field";
import { useFocusFirstError } from "@/components/use-focus-first-error";
import { Button } from "@/components/ui/button";
import { ChipInput } from "@/components/ui/chip";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { initialActionState } from "@/lib/action-state";
import { saveProfileAction } from "../../actions";

export type ProfileFormDefaults = {
  name: string;
  homeCity: string;
  country: string;
  university: string;
  bio: string;
  travelStyles: string[];
  gender: string;
  instagram: string;
  whatsapp: string;
};

export function ProfileForm({ isNew, defaults }: { isNew: boolean; defaults: ProfileFormDefaults }) {
  const [state, formAction, pending] = useActionState(saveProfileAction, initialActionState);
  const errors = state.fieldErrors ?? {};
  const values = { ...defaults, ...(state.values as Partial<ProfileFormDefaults> | undefined) };
  const invalid = (key: string) => ({ "aria-invalid": !!errors[key], "aria-describedby": `${key}-message` });
  const formRef = useFocusFirstError(state);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-space-lg" noValidate>
      <FormAlert message={state.error ?? (state.fieldErrors ? "Please fix the highlighted fields." : undefined)} />

      <Card title="About you">
        <FormField id="name" label="Full name" error={errors.name}>
          <Input id="name" name="name" autoComplete="name" defaultValue={values.name} required {...invalid("name")} />
        </FormField>

        <div className="grid gap-space-lg sm:grid-cols-2">
          <FormField id="homeCity" label="City you live in" error={errors.homeCity}>
            <Input id="homeCity" name="homeCity" placeholder="Poznań" autoComplete="address-level2" defaultValue={values.homeCity} required {...invalid("homeCity")} />
          </FormField>
          <FormField id="country" label="Home country" error={errors.country}>
            <Input id="country" name="country" placeholder="Türkiye" autoComplete="country-name" defaultValue={values.country} required {...invalid("country")} />
          </FormField>
        </div>

        <FormField id="university" label="University" optional error={errors.university}>
          <Input id="university" name="university" placeholder="Adam Mickiewicz University" defaultValue={values.university} {...invalid("university")} />
        </FormField>

        <FormField id="bio" label="Short bio" optional error={errors.bio} hint="Up to 300 characters">
          <Textarea
            id="bio"
            name="bio"
            maxLength={300}
            placeholder="Loves night trains, flea markets and good coffee."
            defaultValue={values.bio}
            {...invalid("bio")}
          />
        </FormField>
      </Card>

      <Card title="Travel style" subtitle="Helps others see if you'd travel well together.">
        <div className="flex flex-wrap gap-space-sm">
          {TRAVEL_STYLES.map((s) => (
            <ChipInput key={s} name="travelStyles" value={s} defaultChecked={values.travelStyles.includes(s)}>
              {TRAVEL_STYLE_LABELS[s].emoji} {TRAVEL_STYLE_LABELS[s].label}
            </ChipInput>
          ))}
        </div>
      </Card>

      <Card
        title="Contact details"
        subtitle="Only shown to people on an accepted trip with you — never publicly."
        icon={<Lock className="size-4 text-primary" />}
      >
        <div className="grid gap-space-lg sm:grid-cols-2">
          <FormField id="instagram" label="Instagram" optional error={errors.instagram}>
            <div className="relative">
              <AtSign className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-secondary" />
              <Input id="instagram" name="instagram" placeholder="username" autoCapitalize="none" defaultValue={values.instagram} className="pl-10" {...invalid("instagram")} />
            </div>
          </FormField>
          <FormField id="whatsapp" label="WhatsApp" optional error={errors.whatsapp}>
            <div className="relative">
              <MessageCircle className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-secondary" />
              <Input id="whatsapp" name="whatsapp" type="tel" placeholder="+48 600 000 000" defaultValue={values.whatsapp} className="pl-10" {...invalid("whatsapp")} />
            </div>
          </FormField>
        </div>
        <FormField
          id="gender"
          label="Gender"
          optional
          error={errors.gender}
          hint="Private. Only used so you can join women-only or men-only trips."
        >
          <Select id="gender" name="gender" defaultValue={values.gender} {...invalid("gender")}>
            <option value="">Not set</option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {GENDER_LABELS[g]}
              </option>
            ))}
          </Select>
        </FormField>
      </Card>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving…" : isNew ? "Save and continue" : "Save changes"}
      </Button>
    </form>
  );
}

function Card({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-space-lg rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1 md:p-space-xl">
      <div className="flex flex-col gap-space-xs">
        <h2 className="flex items-center gap-space-sm text-title-md text-on-surface">
          {icon}
          {title}
        </h2>
        {subtitle && <p className="text-body-sm text-secondary">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
