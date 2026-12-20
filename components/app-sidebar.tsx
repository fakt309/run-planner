import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
} from "@/components/ui/sidebar"
import Schedule from "@/components/schedule"
import Location from "@/components/location"

export function AppSidebar() {

  return (
    <Sidebar>
      <SidebarContent>
        <Location/>
        <SidebarGroup>
          <Schedule />
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  )
}
