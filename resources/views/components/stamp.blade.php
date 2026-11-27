@props(['href', 'label', 'text', 'logo', 'filled' => false])
<a class="stamp" href="{{ $href }}" aria-label="{{ $label }}">
    <svg viewBox="0 0 120 120" aria-hidden="true">
        @if ($filled)<circle cx="60" cy="60" r="60" fill="#8C1919"/>@endif
        <g class="ring">
            @unless ($filled)<circle cx="60" cy="60" r="58" fill="none" stroke="currentColor" stroke-width="1"/>@endunless
            <text><textPath href="#circ" textLength="286" lengthAdjust="spacing">{{ rtrim($text) }} </textPath></text>
        </g>
        <image href="{{ $logo }}" x="38" y="42" width="44" height="35"/>
    </svg>
</a>
