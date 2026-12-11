'use client'
import { isPopulated } from '@/utilities/isPopulated'

import type { Form, FormBlock as FormBlockProps, FormSubmission } from '@/payload-types'
import { useEffect, useId, useRef, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { useRouter } from '@/i18n/navigation'
import RichText from '@/components/RichText'
import { Button } from '@/components/ui/button'
import { getClientSideURL } from '@/utilities/getURL'
import { payloadErrorResponseSchema } from '@/utilities/payloadErrorResponse'
import { RenderFormField } from './fields'
import { getFieldValue, getFormDefaultValues, getFormFieldName, type FormValues } from './types'

type Submission =
  | { kind: 'idle' | 'loading' | 'submitted' }
  | { kind: 'error'; message: string; status: number }

type Props = Omit<FormBlockProps, 'form'> & { form?: FormBlockProps['form'] | null }

export const FormBlock = (props: Props) => {
  if (!isPopulated(props.form)) return null
  return <PopulatedFormBlock key={props.form.id} {...props} form={props.form} />
}

const PopulatedFormBlock = ({
  enableIntro,
  form,
  introContent,
}: Omit<FormBlockProps, 'form'> & { form: Form }) => {
  const { confirmationMessage, confirmationType, redirect, submitButtonLabel } = form
  const instanceID = useId()
  const formID = `form-${form.id}-${instanceID}`
  const formMethods = useForm<FormValues>({
    defaultValues: getFormDefaultValues(form.fields, formID),
  })
  const {
    handleSubmit,
    formState: { isSubmitting },
  } = formMethods
  const [submission, setSubmission] = useState<Submission>({ kind: 'idle' })
  const hasSubmitted = submission.kind === 'submitted'
  const router = useRouter()

  const formRef = useRef<HTMLFormElement>(null)
  const activeRequest = useRef<AbortController | null>(null)
  useEffect(() => () => activeRequest.current?.abort(), [])

  const onSubmit = async (values: FormValues) => {
    if (!formRef.current || activeRequest.current) return
    const request = new AbortController()
    activeRequest.current = request
    setSubmission({ kind: 'idle' })
    const loadingTimer = setTimeout(() => setSubmission({ kind: 'loading' }), 1000)
    request.signal.addEventListener('abort', () => clearTimeout(loadingTimer))
    try {
      const submissionData: FormSubmission['submissionData'] = (form.fields ?? []).flatMap(
        (field, index) => {
          if (field.blockType === 'message') return []
          const name = getFormFieldName(formID, field, index)
          return [{ field: field.name, value: getFieldValue(field, values[name]) }]
        },
      )
      const response = await fetch(`${getClientSideURL()}/api/form-submissions`, {
        signal: request.signal,
        body: JSON.stringify({ form: form.id, submissionData }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      if (formRef.current === null || request.signal.aborted) return
      if (!response.ok) {
        const result = payloadErrorResponseSchema.safeParse(await response.json().catch(() => null))
        setSubmission({
          kind: 'error',
          message: (result.success && result.data.errors[0]?.message) || 'Internal Server Error',
          status: response.status,
        })
        return
      }
      setSubmission({ kind: 'submitted' })
      if (confirmationType === 'redirect' && redirect?.url) router.push(redirect.url)
    } finally {
      clearTimeout(loadingTimer)
      activeRequest.current = null
    }
  }

  return (
    <div className="container lg:max-w-[48rem]">
      {enableIntro && introContent && !hasSubmitted && (
        <RichText className="mb-8 lg:mb-12" data={introContent} enableGutter={false} />
      )}
      <div className="p-4 lg:p-6 border border-border rounded-[0.8rem]">
        <FormProvider {...formMethods}>
          {hasSubmitted && confirmationType === 'message' && confirmationMessage && (
            <RichText data={confirmationMessage} />
          )}
          {submission.kind === 'loading' && <p>Loading, please wait...</p>}
          {submission.kind === 'error' && (
            <div role="alert">{`${submission.status}: ${submission.message}`}</div>
          )}
          {!hasSubmitted && (
            <form
              ref={formRef}
              id={formID}
              onSubmit={(event) => {
                handleSubmit(onSubmit)(event).catch(() => {
                  if (formRef.current)
                    setSubmission({ kind: 'error', status: 500, message: 'Something went wrong.' })
                })
              }}
            >
              <div className="mb-4 last:mb-0">
                {form.fields?.map((field, index) => {
                  const name = getFormFieldName(formID, field, index)
                  return (
                    <div className="mb-6 last:mb-0" key={name}>
                      <RenderFormField
                        field={field.blockType === 'message' ? field : { ...field, name }}
                      />
                    </div>
                  )
                })}
              </div>
              <Button form={formID} type="submit" variant="default" disabled={isSubmitting}>
                {submitButtonLabel}
              </Button>
            </form>
          )}
        </FormProvider>
      </div>
    </div>
  )
}
