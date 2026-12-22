import {useState} from 'react';
import {Button,FormFeedback,Input} from 'reactstrap';

// shrinks the chosen photo to 400px JPEG so it is small enough to save in the database
const resize=(file)=>new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file);
    const img=new Image();
    img.onload=()=>{
        const scale=Math.min(1,400 / Math.max(img.width,img.height));
        const canvas=document.createElement('canvas');
        canvas.width=Math.max(1,Math.round(img.width * scale));
        canvas.height=Math.max(1,Math.round(img.height * scale));
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='#fff'; // transparent PNGs would turn black in JPEG
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg',0.8));
    };
    img.onerror=()=>{
        URL.revokeObjectURL(url);
        reject(new Error('Could not read this image'));
    };
    img.src=url;
});

const ImageInput=({value,onChange,label})=>{
    const [error,setError]=useState('');

    const pick=async(e)=>{
        const input=e.target;
        const file=input.files[0];
        if(!file) return;
        setError('');
        try{
            onChange(await resize(file));
        }
        catch(err){
            setError(err.message);
        }
        input.value=''; // lets the same file be chosen again
    };

    return(
        <div className='d-flex align-items-center gap-2 mb-1'>
            {value&&<img src={value} alt='Preview' width={44} height={44} className='rounded object-fit-cover'/>}
            <div className='flex-grow-1'>
                <Input type='file' accept='image/*' bsSize='sm' aria-label={label} invalid={!!error} onChange={pick}/>
                {error&&<FormFeedback>{error}</FormFeedback>}
            </div>
            {value&&<Button type='button' size='sm' color='danger' outline onClick={()=>onChange('')}>Remove image</Button>}
        </div>
    );
};

export default ImageInput;
