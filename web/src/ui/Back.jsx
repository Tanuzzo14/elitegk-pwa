// Intestazione delle pagine interne (Spesa, Messaggi): torna al Percorso.
import {HStack} from "@astryxdesign/core/HStack";
import {VStack} from "@astryxdesign/core/VStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {IconButton} from "@astryxdesign/core/IconButton";
import {Icon} from "@astryxdesign/core/Icon";
import {ArrowLeft} from "lucide-react";
import {act} from "../bff/zf.js";
export default function Back({title, sub}) {
  return (
    <HStack gap={2} vAlign="center">
      <IconButton label="Torna al percorso" variant="ghost" icon={<Icon icon={ArrowLeft}/>} onClick={() => act("go", "j")}/>
      <VStack gap={0}>{sub ? <Text type="supporting" color="secondary">{sub}</Text> : null}<Heading level={1}>{title}</Heading></VStack>
    </HStack>
  );
}
