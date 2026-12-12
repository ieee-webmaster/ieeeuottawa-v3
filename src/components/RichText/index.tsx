import { textPaths } from '@/components/VisualEditor/richText'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import {
  DefaultNodeTypes,
  SerializedBlockNode,
  type DefaultTypedEditorState,
} from '@payloadcms/richtext-lexical'
import {
  JSXConvertersFunction,
  LinkJSXConverter,
  RichText as ConvertRichText,
} from '@payloadcms/richtext-lexical/react'

import { CodeBlock } from '@/blocks/Code/Component'

import type {
  BannerBlock as BannerBlockProps,
  CallToActionBlock as CTABlockProps,
  MediaBlock as MediaBlockProps,
  CodeBlock as CodeBlockProps,
} from '@/payload-types'
import { BannerBlock } from '@/blocks/Banner/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { resolveContentPathFromReference } from '@/routing/resolveContentPath'
import { cn } from '@/utilities/ui'

type NodeTypes =
  | DefaultNodeTypes
  | SerializedBlockNode<CTABlockProps | MediaBlockProps | BannerBlockProps | CodeBlockProps>

const jsxConverters: JSXConvertersFunction<NodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  link: (args) => {
    const { node, nodesToJSX } = args
    const reference = node.fields.linkType === 'internal' ? node.fields.doc : undefined
    const href = reference
      ? resolveContentPathFromReference(reference.relationTo, reference.value)
      : null
    if (node.fields.linkType === 'internal' && !href) {
      return nodesToJSX({ nodes: node.children })
    }

    const converter = LinkJSXConverter({ internalDocToHref: () => href ?? '' }).link
    return typeof converter === 'function' ? converter(args) : converter
  },
  blocks: {
    banner: ({ node }) => <BannerBlock className="col-start-2 mb-4" {...node.fields} />,
    mediaBlock: ({ node }) => (
      <MediaBlock
        className="col-start-1 col-span-3"
        imgClassName="m-0"
        {...node.fields}
        captionClassName="mx-auto max-w-[48rem]"
        enableGutter={false}
      />
    ),
    code: ({ node }) => <CodeBlock className="col-start-2" {...node.fields} />,
    cta: ({ node }) => <CallToActionBlock {...node.fields} />,
  },
})

type Props = {
  editPath?: string
  data: DefaultTypedEditorState
  enableGutter?: boolean
  enableProse?: boolean
} & React.HTMLAttributes<HTMLDivElement>

export default function RichText(props: Props) {
  const { editPath, className, enableProse = true, enableGutter = true, ...rest } = props
  const converters = editPath ? editableConverters(rest.data?.root) : jsxConverters
  return (
    <div
      data-edit-rich={editPath}
      className={cn(
        'payload-richtext',
        {
          container: enableGutter,
          'max-w-none': !enableGutter,
          'mx-auto prose dark:prose-invert': enableProse,
        },
        className,
      )}
    >
      <ConvertRichText disableContainer converters={converters} {...rest} />
    </div>
  )
}

function editableConverters(root: unknown) {
  const paths = textPaths(root)
  const converters: JSXConvertersFunction<NodeTypes> = (args) => {
    const defaults = jsxConverters(args)
    return {
      ...defaults,
      text: (props) => {
        const convert = args.defaultConverters.text
        const text = typeof convert === 'function' ? convert(props) : convert
        return <span data-edit-run={paths.get(props.node)}>{text}</span>
      },
    }
  }
  return converters
}
