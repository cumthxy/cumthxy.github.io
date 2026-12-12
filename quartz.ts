import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { Board, Canopy, Notes } from "./quartz/components/Journal"

const config = await loadQuartzConfig()
export default config
const { defaults } = await loadQuartzLayout()
export const layout = await loadQuartzLayout({
  defaults: {
    left: [...(defaults.left ?? []), Notes],
    right: [Board, ...(defaults.right ?? [])],
    beforeBody: [Canopy, ...(defaults.beforeBody ?? [])],
  },
})
