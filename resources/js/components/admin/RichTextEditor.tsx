import { CKEditor } from '@ckeditor/ckeditor5-react';
import {
    ClassicEditor,
    Essentials,
    Paragraph,
    Bold,
    Italic,
    Underline,
    Link,
    List,
    Heading,
    BlockQuote,
    Table,
    TableToolbar,
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';

export default function RichTextEditor({
    value,
    onChange,
    name,
    label,
    disabled = false,
}: {
    value: string;
    onChange: (html: string) => void;
    name?: string;
    label: string;
    disabled?: boolean;
}) {
    return (
        <div className="catalog-editor space-y-2">
            <p className="text-sm font-medium">{label}</p>
            {name && <input type="hidden" name={name} value={value} />}
            <CKEditor
                editor={ClassicEditor}
                disabled={disabled}
                data={value}
                config={{
                    licenseKey: import.meta.env.VITE_CKEDITOR_LICENSE_KEY || 'GPL',
                    plugins: [
                        Essentials,
                        Paragraph,
                        Bold,
                        Italic,
                        Underline,
                        Link,
                        List,
                        Heading,
                        BlockQuote,
                        Table,
                        TableToolbar,
                    ],
                    toolbar: [
                        'undo',
                        'redo',
                        '|',
                        'heading',
                        '|',
                        'bold',
                        'italic',
                        'underline',
                        'link',
                        '|',
                        'bulletedList',
                        'numberedList',
                        'blockQuote',
                        'insertTable',
                    ],
                    table: { contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'] },
                    link: { defaultProtocol: 'https://', allowedProtocols: ['https?', 'mailto', 'tel'] },
                    label,
                }}
                onChange={(_, editor) => onChange(editor.getData())}
            />
        </div>
    );
}
