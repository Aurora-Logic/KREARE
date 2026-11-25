@props(['num'])
<span {{ $attributes->class('label') }}>{{ sprintf('%02d', $num) }} × {{ $slot }}</span>
