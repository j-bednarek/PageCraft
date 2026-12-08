import TextField from './TextField';
import TextareaField from './TextareaField';
import ColorField from './ColorField';
import FontField from './FontField';
import StyledTextField from './StyledTextField';
import ImageField from './ImageField';
import LinksField from './LinksField';
import ListField from './ListField';
import PresetField from './PresetField';
import ChoiceField from './ChoiceField';

export default {
    text: TextField,
    url: TextField,
    email: TextField,
    textarea: TextareaField,
    color: ColorField,
    font: FontField,
    styledText: StyledTextField,
    image: ImageField,
    links: LinksField,
    list: ListField,
    presets: PresetField,
    choice: ChoiceField,
};
