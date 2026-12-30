
import { z } from 'zod';

export const studentSchema = z.object({
    name: z.string().trim().min(1, 'Student name is required'),

    email: z
        .string()
        .trim()
        .min(1, 'Email is required')
        .email('Please enter a valid email address'),

    phone: z
        .string()
        .trim()
        .regex(/^\d{10,15}$/, 'Phone number must contain 10 to 15 digits'),

    father_name: z
        .string()
        .trim()
        .min(1, "Father's name is required"),

    age: z
        .string()
        .trim()
        .min(1, 'Age is required')
        .transform(Number)
        .pipe(
            z
                .number()
                .int('Age must be a whole number')
                .min(1, 'Age must be at least 1')
                .max(120, 'Age cannot be greater than 120'),
        ),

    course: z.string().trim().min(1, 'Course is required'),
});

export type StudentFormData = z.infer<typeof studentSchema>;
