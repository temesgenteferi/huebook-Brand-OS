import type { Block, BlockType, Brand } from "@/lib/schema";

export type BlockProps<T extends BlockType> = { block: Extract<Block, { type: T }>; brand: Brand };
export type BlockView<T extends BlockType> = (props: BlockProps<T>) => React.ReactNode;
