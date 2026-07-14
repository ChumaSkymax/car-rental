import { SearchIcon } from 'lucide-react'

const Search = () => {
    return (
        <div className='flex items-center border pl-4 gap-2 border-gray-500/80
         h-[46px] rounded-full overflow-hidden max-w-md w-full mt-4 '>
            <SearchIcon className='w-4 h-4 text-gray-400' />
            <input type="text" placeholder='Search by Model, Make , Locations and more' className='w-full h-full outline-none text-sm text-gray-700' />
        </div>
    )
}

export default Search