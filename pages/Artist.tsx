import { AdminNavbar } from "../components/layout/AdminNavbar.tsx";
import React, { useState } from "react";
import { ButtonGroup } from "flowbite-react";
import { ArtistListTable } from "../components/artist/ArtistListTable.tsx";
import { ArtistGroupTable } from "../components/artist/ArtistGroupTable.tsx";
import { HelpTip } from "../components/common/HelpTip.tsx";
import { ToggleButton } from "../components/common/ToggleButton.tsx";

const Artist: React.FC = () => {
  const [selected, setSelected] = useState<"list" | "group">("list");

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <AdminNavbar />
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <ButtonGroup>
              <ToggleButton
                selected={selected === "list"}
                onClick={() => setSelected("list")}
              >
                아티스트 목록
              </ToggleButton>
              <ToggleButton
                selected={selected === "group"}
                onClick={() => setSelected("group")}
              >
                그룹-멤버 그룹화
              </ToggleButton>
            </ButtonGroup>
            <HelpTip
              guide="db-group"
              text="그룹과 멤버의 아티스트 ID를 짝지어 두는 표입니다. 아티스트 목록에서 그룹을 크롤링해 저장하면 자동으로 채워집니다."
            />
          </div>

          {selected === "list" && <ArtistListTable></ArtistListTable>}

          {selected === "group" && <ArtistGroupTable></ArtistGroupTable>}
        </div>
      </main>
    </div>
  );
};

export default Artist;
