const plugin = require("@opencode/plugin");

module.exports = plugin.defineWindow((ctx) => {
  ctx.AddTheme({
    id: "knafeh",
    name: "Knafeh Clear",
    light: {
      overrides: { "syntax-comment": "#574F43" },
      v2Overrides: { "border-border-focus": "#925500" },
      palette: {
        neutral: "#EFE7D5",
        ink: "#262523",
        primary: "#FFB859",
        success: "#BBDC99",
        warning: "#FFD27C",
        error: "#FFA992",
        info: "#8BDFF0",
        accent: "#ADBEFF",
        interactive: "#FFB859",
        diffAdd: "#BBDC99",
        diffDelete: "#FFA992",
      },
    },
    dark: {
      overrides: {
        "syntax-type": "#F4B5AD",
        "syntax-constant": "#FFD27C",
        "syntax-comment": "#C7C0B1",
      },
      palette: {
        neutral: "#262523",
        ink: "#EFE7D5",
        primary: "#FFB859",
        success: "#BBDC99",
        warning: "#FFD27C",
        error: "#FFA992",
        info: "#8BDFF0",
        accent: "#ADBEFF",
        interactive: "#FFB859",
        diffAdd: "#BBDC99",
        diffDelete: "#FFA992",
      },
    },
  });
});
