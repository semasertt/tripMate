"use client";

import { ActionButton } from "@/components/action-button";
import { PhotoUploadButton } from "@/components/photo-upload-button";
import { removeAvatarAction } from "../account-actions";

export function AvatarControls({ hasPhoto }: { hasPhoto: boolean }) {
  return (
    <div className="flex gap-1">
      <PhotoUploadButton
        variant="outline"
        size="sm"
        multiple={false}
        maxSize={512}
        label={hasPhoto ? "Change photo" : "Add photo"}
        fields={{ kind: "avatar" }}
      />
      {hasPhoto && (
        <ActionButton variant="ghost" size="sm" action={removeAvatarAction} confirm="Remove your profile photo?">
          Remove
        </ActionButton>
      )}
    </div>
  );
}
