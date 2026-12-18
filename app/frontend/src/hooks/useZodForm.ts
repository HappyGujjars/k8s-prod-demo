import { useFormik, type FormikConfig, type FormikValues } from 'formik';
import type { z } from 'zod';
import { toFormikValidationSchema } from 'zod-formik-adapter';

export interface IUseZodFormOptions<
  TValues extends FormikValues,
  TOutput = TValues,
> {
  initialValues: TValues;
  schema: z.ZodType<TOutput>;
  onSubmit: FormikConfig<TValues>['onSubmit'];
  enableReinitialize?: boolean;
}

export function useZodForm<
  TValues extends FormikValues,
  TOutput = TValues,
>({
  initialValues,
  schema,
  onSubmit,
  enableReinitialize = true,
}: IUseZodFormOptions<TValues, TOutput>) {
  return useFormik<TValues>({
    initialValues,
    validationSchema: toFormikValidationSchema(schema),
    enableReinitialize,
    onSubmit,
  });
}
