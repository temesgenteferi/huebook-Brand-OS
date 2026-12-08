import type { Block, BlockType, Brand } from "@/lib/schema";
import { DownloadsBlock, TokensBlock } from "./dev";
import { DoDontBlock, PrinciplesBlock, TextBlock, VoiceBlock, WordListBlock } from "./text";
import type { BlockView } from "./types";
import {
  ColorPairsBlock,
  LogoRulesBlock,
  LogosBlock,
  PaletteBlock,
  TypeScaleBlock,
  TypeSpecimenBlock,
} from "./visual";

/**
 * One entry per block type. Adding a block type = add it to the schema
 * and register its view here. TypeScript fails the build if one is missing.
 * (The editor's Inspector forms will be registered alongside in Phase 2.)
 */
const registry: { [K in BlockType]: BlockView<K> } = {
  text: TextBlock,
  principles: PrinciplesBlock,
  logos: LogosBlock,
  logoRules: LogoRulesBlock,
  palette: PaletteBlock,
  colorPairs: ColorPairsBlock,
  typeSpecimen: TypeSpecimenBlock,
  typeScale: TypeScaleBlock,
  voice: VoiceBlock,
  wordList: WordListBlock,
  doDont: DoDontBlock,
  tokens: TokensBlock,
  downloads: DownloadsBlock,
};

export function RenderBlock({ block, brand }: { block: Block; brand: Brand }) {
  const View = registry[block.type] as BlockView<typeof block.type>;
  return <View block={block as never} brand={brand} />;
}
