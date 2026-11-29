import createIconSet from "@expo/vector-icons/createIconSet";
import glyphs from "../../assets/ui-glyphs.json";

// Keep the web download proportional to the icons used by this workspace.
export default createIconSet(glyphs, "FinanceForwardIcons", require("../../assets/ui-icons.ttf"));
