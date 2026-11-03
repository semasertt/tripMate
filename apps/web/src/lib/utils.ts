import { createCn } from "cn/config"

// The DESIGN.md type scale (globals.css --text-*) has custom names. Without registering them,
// the merger treats e.g. `text-title-sm` as a text color and drops `text-on-primary`.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-lg",
            "display-lg-mobile",
            "headline-lg",
            "headline-lg-mobile",
            "headline-md",
            "headline-sm",
            "title-md",
            "title-sm",
            "body-lg",
            "body-md",
            "body-sm",
            "label-md",
            "label-sm",
          ],
        },
      ],
    },
  },
})
